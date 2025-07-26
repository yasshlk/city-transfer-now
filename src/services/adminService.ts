import { supabase } from '@/lib/supabase';

export interface Driver {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  license_number: string;
  is_active: boolean;
  rating?: number;
  total_rides?: number;
  years_experience?: number;
  languages?: string[];
  service_areas?: string[];
  operation_start_time?: string;
  operation_end_time?: string;
  available_days?: string[];
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: number;
  booking_id: string;
  client_name: string;
  whatsapp_number: string;
  email?: string;
  nationality: string;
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
  assigned_driver_id?: number;
  assigned_vehicle_id?: number;
  status: 'pending' | 'confirmed' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  special_requests?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  confirmed_at?: string;
  completed_at?: string;
}

export interface DashboardStats {
  totalDrivers: number;
  activeDrivers: number;
  pendingDrivers: number;
  totalBookings: number;
  activeBookings: number;
  completedBookings: number;
  totalRevenue: number;
  monthlyRevenue: number;
}

export interface ActivityLog {
  id: string;
  action: string;
  description: string;
  entity_type: 'driver' | 'booking' | 'system';
  entity_id?: string;
  created_at: string;
}

class AdminService {
  // Dashboard Statistics
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      // Get driver statistics
      const { data: drivers, error: driversError } = await supabase
        .from('drivers')
        .select('id, is_active');

      if (driversError) throw driversError;

      const totalDrivers = drivers?.length || 0;
      const activeDrivers = drivers?.filter(d => d.is_active).length || 0;
      const pendingDrivers = 0; // No pending status in current schema

      // Get booking statistics
      const { data: bookings, error: bookingsError } = await supabase
        .from('bookings')
        .select('id, status, total_price_eur, created_at');

      if (bookingsError) throw bookingsError;

      const totalBookings = bookings?.length || 0;
      const activeBookings = bookings?.filter(b => b.status === 'in_progress' || b.status === 'confirmed' || b.status === 'assigned').length || 0;
      const completedBookings = bookings?.filter(b => b.status === 'completed').length || 0;

      // Calculate revenue
      const totalRevenue = bookings?.reduce((sum, booking) => sum + (booking.total_price_eur || 0), 0) || 0;
      
      // Monthly revenue (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const monthlyRevenue = bookings
        ?.filter(b => new Date(b.created_at) >= thirtyDaysAgo)
        .reduce((sum, booking) => sum + (booking.total_price_eur || 0), 0) || 0;

      return {
        totalDrivers,
        activeDrivers,
        pendingDrivers,
        totalBookings,
        activeBookings,
        completedBookings,
        totalRevenue,
        monthlyRevenue
      };
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  }

  // Driver Management
  async getDrivers(): Promise<Driver[]> {
    try {
      const { data, error } = await supabase
        .from('drivers')
        .select(`
          id,
          full_name,
          phone,
          email,
          license_number,
          is_active,
          rating,
          total_rides,
          years_experience,
          languages,
          service_areas,
          operation_start_time,
          operation_end_time,
          available_days,
          created_at,
          updated_at
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      console.log('Drivers data from DB:', data);
      console.log('Active drivers:', data?.filter(d => d.is_active));

      return data || [];
    } catch (error) {
      console.error('Error fetching drivers:', error);
      throw error;
    }
  }

  async getDriverById(id: string): Promise<Driver | null> {
    try {
      const { data, error } = await supabase
        .from('drivers')
        .select(`
          id,
          full_name,
          phone,
          email,
          license_number,
          is_active,
          rating,
          total_rides,
          years_experience,
          languages,
          service_areas,
          operation_start_time,
          operation_end_time,
          available_days,
          created_at,
          updated_at
        `)
        .eq('id', id)
        .single();

      if (error) throw error;

      return data;
    } catch (error) {
      console.error('Error fetching driver:', error);
      throw error;
    }
  }

  // Get available drivers based on booking time and requirements
  async getAvailableDriversForBooking(
    bookingDate: string, 
    bookingTime: string, 
    rideType: string
  ): Promise<Driver[]> {
    try {
      // Get the day of week from booking date
      const bookingDateTime = new Date(bookingDate);
      const dayOfWeek = bookingDateTime.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
      
      // Get all active drivers
      const { data: allDrivers, error } = await supabase
        .from('drivers')
        .select(`
          id,
          full_name,
          phone,
          email,
          license_number,
          is_active,
          rating,
          total_rides,
          years_experience,
          languages,
          service_areas,
          operation_start_time,
          operation_end_time,
          available_days,
          created_at,
          updated_at
        `)
        .eq('is_active', true)
        .order('rating', { ascending: false });

      if (error) throw error;

      if (!allDrivers) return [];

      // Filter drivers based on availability (when smart filtering is enabled)
      const availableDrivers = allDrivers.filter(driver => {
        // Check if driver is available on the booking day
        const isAvailableOnDay = driver.available_days?.includes(dayOfWeek) ?? true;
        if (!isAvailableOnDay) return false;

        // Check if booking time is within driver's operation hours
        if (driver.operation_start_time && driver.operation_end_time) {
          const bookingTimeStr = bookingTime;
          const startTime = driver.operation_start_time;
          const endTime = driver.operation_end_time;
          
          // Convert times to comparable format
          const isWithinHours = this.isTimeInRange(bookingTimeStr, startTime, endTime);
          if (!isWithinHours) return false;
        }

        // Check if driver provides the required service type
        if (rideType.includes('airport') && driver.service_areas) {
          const providesAirportService = driver.service_areas.some(area => 
            area.toLowerCase().includes('airport') || area.toLowerCase().includes('airport transfer')
          );
          if (!providesAirportService) return false;
        }

        return true;
      });

      console.log('Available drivers for booking:', {
        bookingDate,
        bookingTime,
        rideType,
        dayOfWeek,
        totalDrivers: allDrivers.length,
        availableDrivers: availableDrivers.length
      });

      return availableDrivers;
    } catch (error) {
      console.error('Error fetching available drivers:', error);
      throw error;
    }
  }

  // Helper function to check if time is within range
  private isTimeInRange(time: string, startTime: string, endTime: string): boolean {
    const timeMinutes = this.timeToMinutes(time);
    const startMinutes = this.timeToMinutes(startTime);
    const endMinutes = this.timeToMinutes(endTime);
    
    // Handle overnight shifts (e.g., 22:00 to 06:00)
    if (endMinutes < startMinutes) {
      return timeMinutes >= startMinutes || timeMinutes <= endMinutes;
    }
    
    return timeMinutes >= startMinutes && timeMinutes <= endMinutes;
  }

  // Helper function to convert time string to minutes
  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  async updateDriverStatus(id: string, status: 'pending' | 'active' | 'inactive'): Promise<void> {
    try {
      const { error } = await supabase
        .from('drivers')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating driver status:', error);
      throw error;
    }
  }

  async deleteDriver(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('drivers')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting driver:', error);
      throw error;
    }
  }

  // Booking Management
  async getBookings(): Promise<Booking[]> {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id,
          booking_id,
          client_name,
          whatsapp_number,
          email,
          nationality,
          ride_type,
          from_location_id,
          to_location_id,
          trip_date,
          trip_time,
          flight_number,
          flight_time,
          passenger_count,
          vehicle_count,
          base_price_eur,
          total_price_eur,
          reservation_fee_eur,
          cash_amount_eur,
          currency_used,
          exchange_rate,
          stripe_session_id,
          stripe_payment_intent_id,
          payment_status,
          paid_at,
          assigned_driver_id,
          assigned_vehicle_id,
          status,
          special_requests,
          notes,
          created_at,
          updated_at,
          confirmed_at,
          completed_at
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('Error fetching bookings:', error);
      throw error;
    }
  }

  async getBookingById(id: string): Promise<Booking | null> {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id,
          booking_id,
          client_name,
          whatsapp_number,
          email,
          nationality,
          ride_type,
          from_location_id,
          to_location_id,
          trip_date,
          trip_time,
          flight_number,
          flight_time,
          passenger_count,
          vehicle_count,
          base_price_eur,
          total_price_eur,
          reservation_fee_eur,
          cash_amount_eur,
          currency_used,
          exchange_rate,
          stripe_session_id,
          stripe_payment_intent_id,
          payment_status,
          paid_at,
          assigned_driver_id,
          assigned_vehicle_id,
          status,
          special_requests,
          notes,
          created_at,
          updated_at,
          confirmed_at,
          completed_at
        `)
        .eq('id', id)
        .single();

      if (error) throw error;

      return data;
    } catch (error) {
      console.error('Error fetching booking:', error);
      throw error;
    }
  }

  async updateBookingStatus(id: string, status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled'): Promise<void> {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating booking status:', error);
      throw error;
    }
  }

  async assignDriverToBooking(bookingId: string, driverId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ 
          assigned_driver_id: driverId, 
          status: 'assigned',
          updated_at: new Date().toISOString() 
        })
        .eq('id', bookingId);

      if (error) throw error;
    } catch (error) {
      console.error('Error assigning driver to booking:', error);
      throw error;
    }
  }

  async cancelBooking(bookingId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ 
          status: 'cancelled',
          updated_at: new Date().toISOString() 
        })
        .eq('id', bookingId);

      if (error) throw error;
    } catch (error) {
      console.error('Error cancelling booking:', error);
      throw error;
    }
  }

  async completeBooking(bookingId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ 
          status: 'completed',
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString() 
        })
        .eq('id', bookingId);

      if (error) throw error;
    } catch (error) {
      console.error('Error completing booking:', error);
      throw error;
    }
  }

  // Activity Log
  async getActivityLogs(limit: number = 50): Promise<ActivityLog[]> {
    try {
      // For now, we'll create a mock activity log since we don't have a dedicated table
      // In a real implementation, you'd have an activity_logs table
      const mockActivities: ActivityLog[] = [
        {
          id: '1',
          action: 'driver_registered',
          description: 'New driver registered',
          entity_type: 'driver',
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          action: 'booking_completed',
          description: 'Booking completed successfully',
          entity_type: 'booking',
          created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString()
        },
        {
          id: '3',
          action: 'payment_received',
          description: 'Payment received for booking',
          entity_type: 'booking',
          created_at: new Date(Date.now() - 60 * 60 * 1000).toISOString()
        }
      ];

      return mockActivities;
    } catch (error) {
      console.error('Error fetching activity logs:', error);
      throw error;
    }
  }

  // Analytics
  async getRevenueAnalytics(days: number = 30): Promise<{ date: string; revenue: number }[]> {
    try {
      const { data: bookings, error } = await supabase
        .from('bookings')
        .select('total_price_eur, created_at, status')
        .eq('status', 'completed')
        .gte('created_at', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString());

      if (error) throw error;

      // Group by date and calculate daily revenue
      const dailyRevenue = new Map<string, number>();
      
      bookings?.forEach(booking => {
        const date = new Date(booking.created_at).toISOString().split('T')[0];
        dailyRevenue.set(date, (dailyRevenue.get(date) || 0) + (booking.total_price_eur || 0));
      });

      // Convert to array and sort by date
      return Array.from(dailyRevenue.entries())
        .map(([date, revenue]) => ({ date, revenue }))
        .sort((a, b) => a.date.localeCompare(b.date));
    } catch (error) {
      console.error('Error fetching revenue analytics:', error);
      throw error;
    }
  }

  async getBookingAnalytics(days: number = 30): Promise<{ date: string; bookings: number }[]> {
    try {
      const { data: bookings, error } = await supabase
        .from('bookings')
        .select('created_at')
        .gte('created_at', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString());

      if (error) throw error;

      // Group by date and count daily bookings
      const dailyBookings = new Map<string, number>();
      
      bookings?.forEach(booking => {
        const date = new Date(booking.created_at).toISOString().split('T')[0];
        dailyBookings.set(date, (dailyBookings.get(date) || 0) + 1);
      });

      // Convert to array and sort by date
      return Array.from(dailyBookings.entries())
        .map(([date, bookings]) => ({ date, bookings }))
        .sort((a, b) => a.date.localeCompare(b.date));
    } catch (error) {
      console.error('Error fetching booking analytics:', error);
      throw error;
    }
  }
}

export const adminService = new AdminService(); 