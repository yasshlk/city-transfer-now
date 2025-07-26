import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Users, 
  Car, 
  Calendar, 
  BarChart3, 
  Settings, 
  LogOut, 
  Menu,
  X,
  Home,
  FileText,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Eye,
  Edit,
  Trash2,
  Search,
  Filter,
  MoreHorizontal,
  Phone,
  Mail,
  MapPin,
  Plane,
  User,
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock as ClockIcon
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { adminService, Driver, Booking, DashboardStats } from '@/services/adminService';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';

  const Admin = () => {
    const { t } = useLanguage();
    const { toast } = useToast();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [loading, setLoading] = useState(false);
    const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
      const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [availableDrivers, setAvailableDrivers] = useState<Driver[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showDriverAssignment, setShowDriverAssignment] = useState(false);
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [driverSearchTerm, setDriverSearchTerm] = useState<string>('');
  const [filteredAvailableDrivers, setFilteredAvailableDrivers] = useState<Driver[]>([]);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [loadingDrivers, setLoadingDrivers] = useState(false);
  const [showAllDrivers, setShowAllDrivers] = useState(true); // Toggle for showing all drivers



  const navigationItems = [
    { id: 'dashboard', label: t('dashboard'), icon: Home },
    { id: 'drivers', label: t('drivers'), icon: Users },
    { id: 'bookings', label: t('bookings'), icon: Calendar },
    { id: 'analytics', label: t('analytics'), icon: BarChart3 },
    { id: 'reports', label: t('reports'), icon: FileText },
    { id: 'settings', label: t('settings'), icon: Settings },
  ];

  // Load data based on active tab
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        switch (activeTab) {
          case 'dashboard': {
            const [stats, driversData] = await Promise.all([
              adminService.getDashboardStats(),
              adminService.getDrivers()
            ]);
            setDashboardStats(stats);
            setDrivers(driversData);
            setAvailableDrivers(driversData);
            break;
          }
          case 'drivers': {
            const driversData = await adminService.getDrivers();
            setDrivers(driversData);
            setAvailableDrivers(driversData);
            break;
          }
          case 'bookings': {
            const [bookingsData, driversData] = await Promise.all([
              adminService.getBookings(),
              adminService.getDrivers()
            ]);
            setBookings(bookingsData);
            setFilteredBookings(bookingsData);
            setDrivers(driversData);
            setAvailableDrivers(driversData);
            break;
          }
        }
      } catch (error) {
        console.error('Error loading data:', error);
        toast({
          title: "Error",
          description: "Failed to load data. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [activeTab, toast]);

  // Filter bookings based on search and status
  useEffect(() => {
    let filtered = bookings;
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(booking => 
        booking.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.booking_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.whatsapp_number.includes(searchTerm) ||
        (booking.email && booking.email.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(booking => booking.status === statusFilter);
    }
    
    setFilteredBookings(filtered);
  }, [bookings, searchTerm, statusFilter]);

  // Action handlers
  const handleAssignDriver = async () => {
    if (!selectedBooking || !selectedDriverId) return;
    
    setActionLoading('assign');
    try {
      await adminService.assignDriverToBooking(selectedBooking.id.toString(), selectedDriverId);
      
      // Refresh bookings data
      const updatedBookings = await adminService.getBookings();
      setBookings(updatedBookings);
      setFilteredBookings(updatedBookings);
      
      toast({
        title: "Success",
        description: "Driver assigned successfully!",
      });
      
      setShowDriverAssignment(false);
      setSelectedDriverId('');
    } catch (error) {
      console.error('Error assigning driver:', error);
      toast({
        title: "Error",
        description: "Failed to assign driver. Please try again.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;
    
    setActionLoading('cancel');
    try {
      await adminService.cancelBooking(selectedBooking.id.toString());
      
      // Refresh bookings data
      const updatedBookings = await adminService.getBookings();
      setBookings(updatedBookings);
      setFilteredBookings(updatedBookings);
      
      toast({
        title: "Success",
        description: "Booking cancelled successfully!",
      });
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast({
        title: "Error",
        description: "Failed to cancel booking. Please try again.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCompleteBooking = async () => {
    if (!selectedBooking) return;
    
    setActionLoading('complete');
    try {
      await adminService.completeBooking(selectedBooking.id.toString());
      
      // Refresh bookings data
      const updatedBookings = await adminService.getBookings();
      setBookings(updatedBookings);
      setFilteredBookings(updatedBookings);
      
      toast({
        title: "Success",
        description: "Booking completed successfully!",
      });
    } catch (error) {
      console.error('Error completing booking:', error);
      toast({
        title: "Error",
        description: "Failed to complete booking. Please try again.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleContactCustomer = () => {
    if (!selectedBooking) return;
    
    // Open WhatsApp with customer number
    const phoneNumber = selectedBooking.whatsapp_number.replace(/\s/g, '');
    const message = `Hello ${selectedBooking.client_name}, regarding your booking ${selectedBooking.booking_id}...`;
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleBookingModalOpenChange = (open: boolean) => {
    setIsBookingModalOpen(open);
    if (!open) {
      // Reset all modal-related state when modal is closed
      setSelectedBooking(null);
      setShowDriverAssignment(false);
      setSelectedDriverId('');
      setDriverSearchTerm('');
      setAvailableDrivers([]);
      setFilteredAvailableDrivers([]);
      setActionLoading(null);
      setLoadingDrivers(false);
    }
  };

  const ensureDriversLoaded = async () => {
    setLoadingDrivers(true);
    try {
      if (!selectedBooking || showAllDrivers) {
        // If no booking is selected OR toggle is set to show all drivers, load ALL drivers (not just active)
        const driversData = await adminService.getDrivers();
        setDrivers(driversData);
        // For debugging: show ALL drivers, not just active ones
        setAvailableDrivers(driversData);
        setFilteredAvailableDrivers(driversData);
      } else {
        // Get available drivers based on booking details (smart filtering)
        const availableDrivers = await adminService.getAvailableDriversForBooking(
          selectedBooking.trip_date,
          selectedBooking.trip_time,
          selectedBooking.ride_type
        );
        setAvailableDrivers(availableDrivers);
        setFilteredAvailableDrivers(availableDrivers);
      }
    } catch (error) {
      console.error('Error loading drivers:', error);
      toast({
        title: "Error",
        description: "Failed to load drivers. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingDrivers(false);
    }
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-blue-700">{t('total_drivers')}</CardTitle>
                <Users className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-800">{dashboardStats?.totalDrivers || 0}</div>
                <p className="text-xs text-blue-600">{dashboardStats?.activeDrivers || 0} {t('active_drivers').toLowerCase()}</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-green-700">{t('active_bookings')}</CardTitle>
                <Calendar className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-800">{dashboardStats?.activeBookings || 0}</div>
                <p className="text-xs text-green-600">{dashboardStats?.totalBookings || 0} {t('total_bookings').toLowerCase()}</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-purple-700">{t('monthly_revenue')}</CardTitle>
                <DollarSign className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-800">€{dashboardStats?.monthlyRevenue || 0}</div>
                <p className="text-xs text-purple-600">€{dashboardStats?.totalRevenue || 0} {t('total_revenue').toLowerCase()}</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-orange-700">{t('pending_reviews')}</CardTitle>
                <AlertCircle className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-800">{dashboardStats?.pendingDrivers || 0}</div>
                <p className="text-xs text-orange-600">{t('driver_applications')}</p>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { action: 'New driver registered', time: '2 minutes ago', type: 'success' },
                { action: 'Booking completed', time: '15 minutes ago', type: 'info' },
                { action: 'Payment received', time: '1 hour ago', type: 'success' },
                { action: 'Driver application pending', time: '2 hours ago', type: 'warning' },
                { action: 'System maintenance', time: '3 hours ago', type: 'info' },
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                  <div className={`w-2 h-2 rounded-full ${
                    item.type === 'success' ? 'bg-green-500' :
                    item.type === 'warning' ? 'bg-orange-500' : 'bg-blue-500'
                  }`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.action}</p>
                    <p className="text-xs text-gray-500">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <Button className="h-20 flex flex-col gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200">
                <Users className="h-6 w-6" />
                <span className="text-sm">Review Drivers</span>
              </Button>
              <Button className="h-20 flex flex-col gap-2 bg-green-50 hover:bg-green-100 text-green-700 border-green-200">
                <Calendar className="h-6 w-6" />
                <span className="text-sm">View Bookings</span>
              </Button>
              <Button className="h-20 flex flex-col gap-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200">
                <BarChart3 className="h-6 w-6" />
                <span className="text-sm">Analytics</span>
              </Button>
              <Button className="h-20 flex flex-col gap-2 bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200">
                <Settings className="h-6 w-6" />
                <span className="text-sm">Settings</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderDrivers = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Driver Management</h2>
        <Button className="bg-green-600 hover:bg-green-700">
          <Users className="h-4 w-4 mr-2" />
          Add Driver
        </Button>
      </div>
      
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>All Drivers ({drivers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {drivers.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No drivers found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {drivers.map((driver) => (
                  <div key={driver.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                        <Users className="h-6 w-6 text-gray-600" />
                      </div>
                                                            <div>
                                        <h3 className="font-semibold">{driver.full_name}</h3>
                                        <p className="text-sm text-gray-500">{driver.phone}</p>
                                        <p className="text-xs text-gray-400">{driver.email}</p>
                                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="text-sm font-medium">{driver.license_number}</div>
                        <div className="text-xs text-gray-500">License</div>
                      </div>
                                                            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        driver.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                      }`}>
                                        {driver.is_active ? 'Active' : 'Inactive'}
                                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderBookings = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Booking Management</h2>
        <div className="flex gap-2">
          <Button variant="outline" className="bg-white">
            <Calendar className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Calendar className="h-4 w-4 mr-2" />
            New Booking
          </Button>
        </div>
      </div>

      {/* Filters and Search */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search bookings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white border-gray-300"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-white border-gray-300">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="assigned">Assigned</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button variant="outline" className="bg-white border-gray-300">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
              <Button 
                variant="outline" 
                className="bg-white border-gray-300"
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                }}
              >
                Clear
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>All Bookings ({filteredBookings.length})</CardTitle>
              <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                {bookings.length} total
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {filteredBookings.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium">No bookings found</p>
                <p className="text-sm">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((booking) => (
                  <div key={booking.id} className="group relative bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-200 hover:border-blue-300">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                          <Calendar className="h-6 w-6 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-bold text-lg text-gray-900">{booking.booking_id}</h3>
                            <Badge className={`${
                              booking.status === 'completed' ? 'bg-green-100 text-green-700 border-green-200' :
                              booking.status === 'in_progress' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                              booking.status === 'confirmed' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                              booking.status === 'assigned' ? 'bg-indigo-100 text-indigo-700 border-indigo-200' :
                              booking.status === 'pending' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                              'bg-red-100 text-red-700 border-red-200'
                            }`}>
                              {booking.status.replace('_', ' ').toUpperCase()}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-gray-500" />
                              <span className="font-medium">{booking.client_name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 text-gray-500" />
                              <span className="text-sm">{booking.whatsapp_number}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-gray-500" />
                              <span className="text-sm capitalize">{booking.ride_type.replace('-', ' ')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Plane className="h-4 w-4 text-gray-500" />
                              <span className="text-sm">{booking.passenger_count} passengers</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span>{booking.trip_date} at {booking.trip_time}</span>
                              {booking.flight_number && (
                                <span>Flight: {booking.flight_number}</span>
                              )}
                            </div>
                            <div className="text-right">
                              <div className="text-xl font-bold text-green-600">€{booking.total_price_eur}</div>
                              <div className="text-xs text-gray-500">Total Amount</div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 ml-4">
                        <Dialog open={isBookingModalOpen} onOpenChange={handleBookingModalOpenChange}>
                          <DialogTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedBooking(booking);
                                setIsBookingModalOpen(true);
                              }}
                              className="bg-white hover:bg-gray-50"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Booking Details - {booking.booking_id}</DialogTitle>
                              <DialogDescription>
                                Complete booking information and management options
                              </DialogDescription>
                            </DialogHeader>
                            {selectedBooking && (
                              <div className="space-y-6">
                                {/* Customer Information */}
                                <div className="bg-gray-50 p-4 rounded-lg">
                                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    Customer Information
                                  </h3>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <label className="text-sm font-medium text-gray-600">Name</label>
                                      <p className="text-sm">{selectedBooking.client_name}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-600">Phone</label>
                                      <p className="text-sm">{selectedBooking.whatsapp_number}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-600">Email</label>
                                      <p className="text-sm">{selectedBooking.email || 'Not provided'}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-600">Nationality</label>
                                      <p className="text-sm">{selectedBooking.nationality}</p>
                                    </div>
                                  </div>
                                </div>

                                {/* Trip Details */}
                                <div className="bg-blue-50 p-4 rounded-lg">
                                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                                    <MapPin className="h-4 w-4" />
                                    Trip Details
                                  </h3>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <label className="text-sm font-medium text-gray-600">Type</label>
                                      <p className="text-sm capitalize">{selectedBooking.ride_type.replace('-', ' ')}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-600">Date & Time</label>
                                      <p className="text-sm">{selectedBooking.trip_date} at {selectedBooking.trip_time}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-600">Passengers</label>
                                      <p className="text-sm">{selectedBooking.passenger_count} ({selectedBooking.vehicle_count} vehicles)</p>
                                    </div>
                                    {selectedBooking.flight_number && (
                                      <div>
                                        <label className="text-sm font-medium text-gray-600">Flight</label>
                                        <p className="text-sm">{selectedBooking.flight_number} at {selectedBooking.flight_time}</p>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Payment Information */}
                                <div className="bg-green-50 p-4 rounded-lg">
                                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                                    <CreditCard className="h-4 w-4" />
                                    Payment Information
                                  </h3>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <label className="text-sm font-medium text-gray-600">Total Amount</label>
                                      <p className="text-lg font-bold text-green-600">€{selectedBooking.total_price_eur}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-600">Reservation Fee</label>
                                      <p className="text-sm">€{selectedBooking.reservation_fee_eur}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-600">Cash Amount</label>
                                      <p className="text-sm">€{selectedBooking.cash_amount_eur}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-600">Payment Status</label>
                                      <Badge className={`${
                                        selectedBooking.payment_status === 'paid' ? 'bg-green-100 text-green-700' :
                                        selectedBooking.payment_status === 'pending' ? 'bg-orange-100 text-orange-700' :
                                        'bg-red-100 text-red-700'
                                      }`}>
                                        {selectedBooking.payment_status.toUpperCase()}
                                      </Badge>
                                    </div>
                                  </div>
                                </div>

                                {/* Assigned Driver Information */}
                                {selectedBooking.assigned_driver_id && (
                                  <div className="bg-purple-50 p-4 rounded-lg">
                                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                                      <User className="h-4 w-4" />
                                      Assigned Driver
                                    </h3>
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 bg-purple-200 rounded-full flex items-center justify-center">
                                        <User className="h-5 w-5 text-purple-600" />
                                      </div>
                                      <div>
                                        <p className="font-medium text-purple-800">
                                          {drivers.find(d => d.id === selectedBooking.assigned_driver_id?.toString())?.full_name}
                                        </p>
                                        <p className="text-sm text-purple-600">
                                          {drivers.find(d => d.id === selectedBooking.assigned_driver_id?.toString())?.phone}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {/* Management Actions */}
                                <div className="space-y-4 pt-4 border-t">
                                  {/* Status-based actions */}
                                  <div className="flex gap-2">
                                    {selectedBooking.status === 'pending' && (
                                      <>
                                        <Button 
                                          className="flex-1 bg-green-600 hover:bg-green-700"
                                          onClick={async () => {
                                            await ensureDriversLoaded();
                                            setShowDriverAssignment(true);
                                            setSelectedDriverId('');
                                            setDriverSearchTerm('');
                                          }}
                                          disabled={actionLoading !== null}
                                        >
                                          {actionLoading === 'assign' ? (
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                          ) : (
                                            <User className="h-4 w-4 mr-2" />
                                          )}
                                          Assign Driver
                                        </Button>
                                        <Button 
                                          variant="outline" 
                                          className="flex-1 text-red-600 hover:text-red-700 border-red-200"
                                          onClick={handleCancelBooking}
                                          disabled={actionLoading !== null}
                                        >
                                          {actionLoading === 'cancel' ? (
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600 mr-2"></div>
                                          ) : (
                                            <XCircle className="h-4 w-4 mr-2" />
                                          )}
                                          Cancel Booking
                                        </Button>
                                      </>
                                    )}
                                    
                                    {selectedBooking.status === 'assigned' && (
                                      <>
                                        <Button 
                                          className="flex-1 bg-blue-600 hover:bg-blue-700"
                                          onClick={async () => {
                                            await ensureDriversLoaded();
                                            setShowDriverAssignment(true);
                                            setSelectedDriverId('');
                                            setDriverSearchTerm('');
                                          }}
                                          disabled={actionLoading !== null}
                                        >
                                          {actionLoading === 'assign' ? (
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                          ) : (
                                            <User className="h-4 w-4 mr-2" />
                                          )}
                                          Reassign Driver
                                        </Button>
                                        <Button 
                                          className="flex-1 bg-green-600 hover:bg-green-700"
                                          onClick={handleCompleteBooking}
                                          disabled={actionLoading !== null}
                                        >
                                          {actionLoading === 'complete' ? (
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                          ) : (
                                            <CheckCircle2 className="h-4 w-4 mr-2" />
                                          )}
                                          Mark Complete
                                        </Button>
                                      </>
                                    )}
                                    
                                    {selectedBooking.status === 'in_progress' && (
                                      <Button 
                                        className="flex-1 bg-green-600 hover:bg-green-700"
                                        onClick={handleCompleteBooking}
                                        disabled={actionLoading !== null}
                                      >
                                        {actionLoading === 'complete' ? (
                                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                        ) : (
                                          <CheckCircle2 className="h-4 w-4 mr-2" />
                                        )}
                                        Mark Complete
                                      </Button>
                                    )}
                                  </div>
                                  
                                  {/* General actions */}
                                  <div className="flex gap-2">
                                    <Button 
                                      variant="outline" 
                                      className="flex-1"
                                      onClick={handleContactCustomer}
                                    >
                                      <Phone className="h-4 w-4 mr-2" />
                                      Contact Customer
                                    </Button>
                                    <Button variant="outline" className="flex-1">
                                      <Edit className="h-4 w-4 mr-2" />
                                      Edit Booking
                                    </Button>
                                  </div>
                                </div>

                                {/* Driver Assignment Modal */}
                                {showDriverAssignment && (
                                  <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200 max-h-[70vh] overflow-y-auto">
                                    <div className="flex items-center justify-between mb-3">
                                      <h4 className="font-semibold text-blue-800">Assign Driver</h4>
                                      <div className="flex items-center gap-2">
                                        <span className="text-sm text-gray-600">Smart Filtering</span>
                                        <Switch
                                          checked={showAllDrivers}
                                          onCheckedChange={setShowAllDrivers}
                                          className="data-[state=checked]:bg-blue-600"
                                        />
                                        <span className="text-sm text-gray-600">Show All Drivers</span>
                                      </div>
                                    </div>
                                    <div className="space-y-3">
                                      {/* Driver Search */}
                                      <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <Input
                                          placeholder="Search drivers..."
                                          value={driverSearchTerm}
                                          className="pl-10 bg-white border-gray-300"
                                          onChange={(e) => {
                                            const searchTerm = e.target.value;
                                            setDriverSearchTerm(searchTerm);
                                            const filtered = availableDrivers.filter(driver => 
                                              (driver.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                               driver.phone.includes(searchTerm) ||
                                               driver.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                               driver.operation_start_time?.includes(searchTerm) ||
                                               driver.operation_end_time?.includes(searchTerm))
                                            );
                                            setFilteredAvailableDrivers(filtered);
                                          }}
                                        />
                                      </div>
                                      

                                      
                                      {/* Selected Driver Preview */}
                                      {selectedDriverId && (
                                        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                                          <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                                <User className="h-5 w-5 text-green-600" />
                                              </div>
                                              <div>
                                                <p className="font-semibold text-green-800">
                                                  {availableDrivers.find(d => d.id === selectedDriverId)?.full_name}
                                                </p>
                                                <p className="text-sm text-green-600">
                                                  {availableDrivers.find(d => d.id === selectedDriverId)?.phone}
                                                </p>
                                              </div>
                                            </div>
                                            <CheckCircle2 className="h-6 w-6 text-green-600" />
                                          </div>
                                        </div>
                                      )}
                                      
                                      {/* Driver List */}
                                      <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg bg-white">
                                        {loadingDrivers ? (
                                          <div className="p-4 text-center text-gray-500">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                                            <p>Loading drivers...</p>
                                          </div>
                                        ) : filteredAvailableDrivers.length === 0 ? (
                                          <div className="p-4 text-center text-gray-500">
                                            <User className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                                            <p>{driverSearchTerm ? 'No drivers match your search' : 'No available drivers found for this booking time'}</p>
                                          </div>
                                        ) : (
                                          <div className="divide-y divide-gray-100">
                                            {filteredAvailableDrivers.map((driver) => (
                                              <div
                                                key={driver.id}
                                                className={`p-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                                                  selectedDriverId === driver.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                                                }`}
                                                onClick={() => setSelectedDriverId(driver.id)}
                                              >
                                                <div className="flex items-center justify-between">
                                                  <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                      <User className="h-4 w-4 text-blue-600" />
                                                    </div>
                                                    <div>
                                                      <p className="font-medium text-gray-900">{driver.full_name}</p>
                                                      <p className="text-sm text-gray-500">{driver.phone}</p>
                                                      {driver.email && (
                                                        <p className="text-xs text-gray-400">{driver.email}</p>
                                                      )}
                                                      {driver.operation_start_time && driver.operation_end_time && (
                                                        <p className="text-xs text-blue-600">
                                                          🕐 {driver.operation_start_time} - {driver.operation_end_time}
                                                        </p>
                                                      )}
                                                      {driver.available_days && driver.available_days.length > 0 && (
                                                        <p className="text-xs text-green-600">
                                                          📅 {driver.available_days.slice(0, 3).join(', ')}
                                                          {driver.available_days.length > 3 && '...'}
                                                        </p>
                                                      )}
                                                    </div>
                                                  </div>
                                                  <div className="flex items-center gap-2">
                                                    {driver.rating && (
                                                      <div className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                                                        ⭐ {driver.rating}
                                                      </div>
                                                    )}
                                                    {selectedDriverId === driver.id && (
                                                      <CheckCircle2 className="h-5 w-5 text-blue-600" />
                                                    )}
                                                  </div>
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                      
                                      {/* Action Buttons */}
                                      <div className="flex gap-2 pt-3 border-t border-blue-200">
                                        <Button 
                                          className="flex-1 bg-green-600 hover:bg-green-700"
                                          onClick={handleAssignDriver}
                                          disabled={!selectedDriverId || actionLoading !== null}
                                        >
                                          {actionLoading === 'assign' ? (
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                          ) : (
                                            <CheckCircle2 className="h-4 w-4 mr-2" />
                                          )}
                                          {selectedDriverId ? 'Confirm Assignment' : 'Select a Driver First'}
                                        </Button>
                                        <Button 
                                          variant="outline" 
                                          className="flex-1"
                                          onClick={() => {
                                            setShowDriverAssignment(false);
                                            setSelectedDriverId('');
                                            setDriverSearchTerm('');
                                          }}
                                        >
                                          Cancel Assignment
                                        </Button>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                        
                        <Button variant="outline" size="sm" className="bg-white hover:bg-gray-50">
                          <Edit className="h-4 w-4" />
                        </Button>
                        
                        <Button variant="outline" size="sm" className="bg-white hover:bg-gray-50">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard();
      case 'drivers':
        return renderDrivers();
      case 'bookings':
        return renderBookings();
      case 'analytics':
        return <div className="text-center py-12"><h2 className="text-2xl font-bold">Analytics Dashboard</h2><p className="text-gray-500">Coming soon...</p></div>;
      case 'reports':
        return <div className="text-center py-12"><h2 className="text-2xl font-bold">Reports</h2><p className="text-gray-500">Coming soon...</p></div>;
      case 'settings':
        return <div className="text-center py-12"><h2 className="text-2xl font-bold">Settings</h2><p className="text-gray-500">Coming soon...</p></div>;
      default:
        return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Sidebar Toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="bg-white shadow-lg"
        >
          {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
      </div>

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Car className="h-5 w-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-800">Admin Panel</h1>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                    activeTab === item.id
                      ? 'bg-primary text-white shadow-md'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t">
            <Button variant="outline" className="w-full" onClick={() => window.location.href = '/'}>
              <LogOut className="h-4 w-4 mr-2" />
              Exit Admin
            </Button>
          </div>
        </div>
      </div>

                            {/* Main Content */}
                      <div className="lg:ml-64 min-h-screen">
                        <div className="p-6">
                          {renderContent()}
                        </div>
                      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Admin; 