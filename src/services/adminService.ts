import { supabase } from '@/lib/supabase';

export interface Driver {
  id: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  license_number: string;
  status: 'pending' | 'active' | 'inactive';
  rating?: number;
  total_rides?: number;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: string;
  pickup_time: string;
  passengers: number;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  driver_id?: string;
  created_at: string;
  updated_at: string;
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
        .select('id, status');

      if (driversError) throw driversError;

      const totalDrivers = drivers?.length || 0;
      const activeDrivers = drivers?.filter(d => d.status === 'active').length || 0;
      const pendingDrivers = drivers?.filter(d => d.status === 'pending').length || 0;

      // Get booking statistics
      const { data: bookings, error: bookingsError } = await supabase
        .from('bookings')
        .select('id, status, total_amount, created_at');

      if (bookingsError) throw bookingsError;

      const totalBookings = bookings?.length || 0;
      const activeBookings = bookings?.filter(b => b.status === 'active' || b.status === 'confirmed').length || 0;
      const completedBookings = bookings?.filter(b => b.status === 'completed').length || 0;

      // Calculate revenue
      const totalRevenue = bookings?.reduce((sum, booking) => sum + (booking.total_amount || 0), 0) || 0;
      
      // Monthly revenue (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const monthlyRevenue = bookings
        ?.filter(b => new Date(b.created_at) >= thirtyDaysAgo)
        .reduce((sum, booking) => sum + (booking.total_amount || 0), 0) || 0;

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
          first_name,
          last_name,
          phone,
          email,
          license_number,
          status,
          created_at,
          updated_at
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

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
          first_name,
          last_name,
          phone,
          email,
          license_number,
          status,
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
          customer_name,
          customer_email,
          customer_phone,
          pickup_location,
          dropoff_location,
          pickup_date,
          pickup_time,
          passengers,
          total_amount,
          status,
          driver_id,
          created_at,
          updated_at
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
          customer_name,
          customer_email,
          customer_phone,
          pickup_location,
          dropoff_location,
          pickup_date,
          pickup_time,
          passengers,
          total_amount,
          status,
          driver_id,
          created_at,
          updated_at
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
          driver_id: driverId, 
          status: 'confirmed',
          updated_at: new Date().toISOString() 
        })
        .eq('id', bookingId);

      if (error) throw error;
    } catch (error) {
      console.error('Error assigning driver to booking:', error);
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
        .select('total_amount, created_at, status')
        .eq('status', 'completed')
        .gte('created_at', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString());

      if (error) throw error;

      // Group by date and calculate daily revenue
      const dailyRevenue = new Map<string, number>();
      
      bookings?.forEach(booking => {
        const date = new Date(booking.created_at).toISOString().split('T')[0];
        dailyRevenue.set(date, (dailyRevenue.get(date) || 0) + (booking.total_amount || 0));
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