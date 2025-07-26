import { supabase } from '@/lib/supabase';

export interface PaymentRecord {
  id: number;
  booking_id: number;
  stripe_session_id?: string;
  stripe_payment_intent_id?: string;
  stripe_charge_id?: string;
  amount_eur: number;
  currency_used: string;
  exchange_rate: number;
  amount_in_currency?: number;
  payment_status: 'pending' | 'processing' | 'paid' | 'failed' | 'refunded' | 'disputed';
  payment_method: 'card' | 'bank_transfer' | 'cash' | 'other';
  paid_at?: string;
  failure_reason?: string;
  refund_reason?: string;
  refunded_at?: string;
  refunded_amount?: number;
  payment_metadata?: Record<string, unknown>;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Create a payment record
export const createPayment = async (
  bookingId: number,
  amount: number,
  currency: string = 'EUR',
  exchangeRate: number = 1.0,
  paymentMethod: 'card' | 'bank_transfer' | 'cash' | 'other' = 'card'
): Promise<PaymentRecord | null> => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .insert({
        booking_id: bookingId,
        amount_eur: amount,
        currency_used: currency,
        exchange_rate: exchangeRate,
        amount_in_currency: amount * exchangeRate,
        payment_status: 'pending',
        payment_method: paymentMethod
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating payment:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error creating payment:', error);
    return null;
  }
};

// Update payment with Stripe session details
export const updatePaymentWithStripeSession = async (
  sessionId: string,
  bookingId: number
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('payments')
      .update({
        stripe_session_id: sessionId,
        payment_status: 'processing',
        updated_at: new Date().toISOString()
      })
      .eq('booking_id', bookingId)
      .eq('payment_status', 'pending');

    if (error) {
      console.error('Error updating payment with Stripe session:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating payment with Stripe session:', error);
    return false;
  }
};

// Update payment status (e.g., when payment is completed)
export const updatePaymentStatus = async (
  sessionId: string,
  status: 'paid' | 'failed' | 'refunded'
): Promise<boolean> => {
  try {
    const updateData: Record<string, unknown> = {
      payment_status: status,
      updated_at: new Date().toISOString()
    };

    if (status === 'paid') {
      updateData.paid_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from('payments')
      .update(updateData)
      .eq('stripe_session_id', sessionId);

    if (error) {
      console.error('Error updating payment status:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating payment status:', error);
    return false;
  }
};

// Get payment details by booking ID
export const getPaymentByBookingId = async (bookingId: number): Promise<PaymentRecord | null> => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('booking_id', bookingId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      console.error('Error getting payment:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error getting payment:', error);
    return null;
  }
};

// Get payment details by Stripe session ID
export const getPaymentBySessionId = async (sessionId: string): Promise<PaymentRecord | null> => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('stripe_session_id', sessionId)
      .single();

    if (error) {
      console.error('Error getting payment by session ID:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error getting payment by session ID:', error);
    return null;
  }
}; 