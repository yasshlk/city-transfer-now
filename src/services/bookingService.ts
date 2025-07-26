import { supabase } from '@/lib/supabase';
import { BookingFormData } from '@/types/booking';
import { logger } from '@/lib/logger';

export interface BookingRecord {
  id: number;
  booking_id: string;
  client_name: string;
  whatsapp_number: string;
  email?: string;
  nationality?: string;
  ride_type: string;
  from_location_id: number;
  to_location_id: number;
  trip_date: string;
  trip_time: string;
  flight_number?: string;
  flight_time?: string;
  passenger_count: number;
  vehicle_count: number;
  base_price_eur: number;
  total_price_eur: number;
  reservation_fee_eur: number;
  cash_amount_eur: number;
  currency_used: string;
  exchange_rate: number;
  stripe_session_id?: string;
  stripe_payment_intent_id?: string;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  paid_at?: string;
  status: 'pending' | 'confirmed' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
}

// Helper function to get location ID by name
const getLocationIdByName = async (locationName: string): Promise<number | null> => {
  const { data, error } = await supabase
    .from('locations')
    .select('id')
    .eq('name_en', locationName)
    .single();
    
  if (error || !data) {
    logger.error('Location not found:', { locationName, error });
    return null;
  }
  
  return data.id;
};

// Create a new booking record (before payment)
export const createBooking = async (
  formData: BookingFormData, 
  pricing: {
    basePrice: number;
    totalPrice: number;
    reservationFee: number;
    cashAmount: number;
    currency: string;
    exchangeRate: number;
  }
): Promise<{ bookingId: string; id: number } | null> => {
  try {
    // Get location IDs
    const fromLocationId = await getLocationIdByName(formData.pickupLocation);
    const toLocationId = await getLocationIdByName(formData.dropoffLocation);
    
    if (!fromLocationId || !toLocationId) {
      throw new Error('Invalid location names');
    }

    // Generate unique booking ID
    const bookingId = `BK${Date.now()}`;
    
    // Calculate vehicle count (more than 4 passengers need 2 cars)
    const vehicleCount = formData.passengerCount > 4 ? 2 : 1;
    
    // Prepare booking data
    const bookingData = {
      booking_id: bookingId,
      client_name: formData.clientName,
      email: formData.email,
      whatsapp_number: formData.whatsappNumber,
      nationality: formData.nationality || 'OTHER',
      ride_type: formData.rideType,
      from_location_id: fromLocationId,
      to_location_id: toLocationId,
      trip_date: formData.date,
      trip_time: formData.time,
      flight_number: formData.flightNumber || null,
      flight_time: formData.arrivalTime || null,
      passenger_count: formData.passengerCount,
      vehicle_count: vehicleCount,
      base_price_eur: pricing.basePrice,
      total_price_eur: pricing.totalPrice,
      reservation_fee_eur: pricing.reservationFee,
      cash_amount_eur: pricing.cashAmount,
      currency_used: pricing.currency,
      exchange_rate: pricing.exchangeRate,
      payment_status: 'pending' as const,
      status: 'pending' as const
    };

    // Insert booking into database
    logger.info('Inserting booking data');
    const { data, error } = await supabase
      .from('bookings')
      .insert(bookingData)
      .select('id, booking_id')
      .single();

    if (error) {
      console.error('❌ Error creating booking:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      return null;
    }

    return { bookingId: data.booking_id, id: data.id };
  } catch (error) {
    console.error('Error in createBooking:', error);
    return null;
  }
};

// Update booking with Stripe session ID
export const updateBookingWithStripeSession = async (
  bookingId: string,
  stripeSessionId: string
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('bookings')
      .update({ 
        stripe_session_id: stripeSessionId,
        updated_at: new Date().toISOString()
      })
      .eq('booking_id', bookingId);

    if (error) {
      console.error('Error updating booking with Stripe session:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in updateBookingWithStripeSession:', error);
    return false;
  }
};

// Update booking payment status (called after Stripe webhook or success page)
export const updateBookingPaymentStatus = async (
  stripeSessionId: string,
  paymentStatus: 'paid' | 'failed' | 'refunded',
  stripePaymentIntentId?: string
): Promise<boolean> => {
  try {
    const updateData: {
      payment_status: 'paid' | 'failed' | 'refunded';
      updated_at: string;
      paid_at?: string;
      status?: 'confirmed';
      stripe_payment_intent_id?: string;
    } = {
      payment_status: paymentStatus,
      updated_at: new Date().toISOString()
    };

    if (paymentStatus === 'paid') {
      updateData.paid_at = new Date().toISOString();
      updateData.status = 'confirmed'; // Move to confirmed status when paid
    }

    if (stripePaymentIntentId) {
      updateData.stripe_payment_intent_id = stripePaymentIntentId;
    }

    const { error } = await supabase
      .from('bookings')
      .update(updateData)
      .eq('stripe_session_id', stripeSessionId);

    if (error) {
      console.error('Error updating payment status:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in updateBookingPaymentStatus:', error);
    return false;
  }
};

// Get booking by ID
export const getBookingById = async (bookingId: string): Promise<BookingRecord | null> => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        from_location:locations!bookings_from_location_id_fkey(name_en, name_tr),
        to_location:locations!bookings_to_location_id_fkey(name_en, name_tr)
      `)
      .eq('booking_id', bookingId)
      .single();

    if (error || !data) {
      console.error('Booking not found:', bookingId, error);
      return null;
    }

    return data as BookingRecord;
  } catch (error) {
    console.error('Error in getBookingById:', error);
    return null;
  }
};

// Get booking by Stripe session ID
export const getBookingByStripeSession = async (stripeSessionId: string): Promise<BookingRecord | null> => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        from_location:locations!bookings_from_location_id_fkey(name_en, name_tr),
        to_location:locations!bookings_to_location_id_fkey(name_en, name_tr)
      `)
      .eq('stripe_session_id', stripeSessionId)
      .single();

    if (error || !data) {
      console.error('Booking not found by session ID:', stripeSessionId, error);
      return null;
    }

    return data as BookingRecord;
  } catch (error) {
    console.error('Error in getBookingByStripeSession:', error);
    return null;
  }
}; 