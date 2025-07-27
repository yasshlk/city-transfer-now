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
  Clock as ClockIcon,
  Star,
  FileText as FileTextIcon,
  Download,
  ExternalLink,
  Upload,
  Database,
  TestTube
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { adminService, Driver, Booking, DashboardStats, DriverDocument, DriverBooking, DriverVehicle } from '@/services/adminService';
import { getFileUrlWithFallback } from '@/services/driverService';
import FileUploadTest from '@/components/FileUploadTest';
import StorageDiagnostic from '@/components/StorageDiagnostic';
import DocumentUrlTest from '@/components/DocumentUrlTest';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/contexts/AuthContext';

  const Admin = () => {
    const { t } = useLanguage();
    const { toast } = useToast();
    const { logout } = useAuth();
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
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [showDriverModal, setShowDriverModal] = useState(false);
  const [driverApprovalLoading, setDriverApprovalLoading] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [driverFilter, setDriverFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [driverDocuments, setDriverDocuments] = useState<DriverDocument[]>([]);
  const [driverBookings, setDriverBookings] = useState<DriverBooking[]>([]);
  const [driverVehicle, setDriverVehicle] = useState<DriverVehicle | null>(null);
  const [loadingDriverDetails, setLoadingDriverDetails] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState({
    full_name: '',
    phone: '',
    email: '',
    license_number: '',
    vehicle_brand_model: '',
    vehicle_license_plate: '',
    vehicle_seat_count: 4,
    vehicle_has_ac: true
  });
  const [showRidesModal, setShowRidesModal] = useState(false);
  const [allDriverRides, setAllDriverRides] = useState<DriverBooking[]>([]);
  const [loadingRides, setLoadingRides] = useState(false);
  const [showFileUploadTest, setShowFileUploadTest] = useState(false);
  const [showStorageDiagnostic, setShowStorageDiagnostic] = useState(false);
  const [showDocumentUrlTest, setShowDocumentUrlTest] = useState(false);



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

  const handleBookingModalOpenChange = async (open: boolean) => {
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
    } else {
      // Load drivers when modal opens to ensure we have driver data for assigned driver display
      if (drivers.length === 0) {
        try {
          const driversData = await adminService.getDrivers();
          setDrivers(driversData);
        } catch (error) {
          console.error('Error loading drivers for booking preview:', error);
        }
      }
    }
  };

  const handleApproveDriver = async (driverId: string) => {
    setDriverApprovalLoading(driverId);
    try {
              await adminService.approveDriver(driverId, 'Admin User');
      
      // Refresh drivers data
      const updatedDrivers = await adminService.getDrivers();
      setDrivers(updatedDrivers);
      
      toast({
        title: "Success",
        description: "Driver approved successfully!",
      });
      
      setShowDriverModal(false);
      setSelectedDriver(null);
    } catch (error) {
      console.error('Error approving driver:', error);
      toast({
        title: "Error",
        description: "Failed to approve driver. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDriverApprovalLoading(null);
    }
  };

  const handleRejectDriver = async (driverId: string) => {
    if (!rejectionReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a rejection reason.",
        variant: "destructive",
      });
      return;
    }

    setDriverApprovalLoading(driverId);
    try {
              await adminService.rejectDriver(driverId, rejectionReason, 'Admin User');
      
      // Refresh drivers data
      const updatedDrivers = await adminService.getDrivers();
      setDrivers(updatedDrivers);
      
      toast({
        title: "Success",
        description: "Driver rejected successfully!",
      });
      
      setShowRejectionModal(false);
      setShowDriverModal(false);
      setSelectedDriver(null);
      setRejectionReason('');
    } catch (error) {
      console.error('Error rejecting driver:', error);
      toast({
        title: "Error",
        description: "Failed to reject driver. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDriverApprovalLoading(null);
    }
  };

  const loadDriverDetails = async (driverId: string) => {
    setLoadingDriverDetails(true);
    try {
      const [documents, bookings, vehicle] = await Promise.all([
        adminService.getDriverDocuments(driverId),
        adminService.getDriverBookings(driverId),
        adminService.getDriverVehicle(driverId)
      ]);
      
      setDriverDocuments(documents);
      setDriverBookings(bookings);
      setDriverVehicle(vehicle);
    } catch (error) {
      console.error('Error loading driver details:', error);
      toast({
        title: "Error",
        description: "Failed to load driver details.",
        variant: "destructive",
      });
    } finally {
      setLoadingDriverDetails(false);
    }
  };

  const handleEditDriver = (driver: Driver) => {
    setEditFormData({
      full_name: driver.full_name,
      phone: driver.phone,
      email: driver.email || '',
      license_number: driver.license_number,
      vehicle_brand_model: driverVehicle?.brand_model || '',
      vehicle_license_plate: driverVehicle?.license_plate || '',
      vehicle_seat_count: driverVehicle?.seat_count || 4,
      vehicle_has_ac: driverVehicle?.has_ac || true
    });
    setIsEditMode(true);
  };

  const handleSaveDriverChanges = async () => {
    if (!selectedDriver) return;
    
    setDriverApprovalLoading(selectedDriver.id);
    try {
      // Update driver information
      await adminService.updateDriverInfo(selectedDriver.id, {
        full_name: editFormData.full_name,
        phone: editFormData.phone,
        email: editFormData.email,
        license_number: editFormData.license_number
      });

      // Update vehicle information if vehicle exists
      if (driverVehicle) {
        await adminService.updateDriverVehicle(driverVehicle.id, {
          brand_model: editFormData.vehicle_brand_model,
          license_plate: editFormData.vehicle_license_plate,
          seat_count: editFormData.vehicle_seat_count,
          has_ac: editFormData.vehicle_has_ac
        });
      }

      // Refresh data
      const updatedDrivers = await adminService.getDrivers();
      setDrivers(updatedDrivers);
      
      // Update selected driver
      const updatedDriver = updatedDrivers.find(d => d.id === selectedDriver.id);
      if (updatedDriver) {
        setSelectedDriver(updatedDriver);
      }

      // Refresh vehicle data
      const updatedVehicle = await adminService.getDriverVehicle(selectedDriver.id);
      setDriverVehicle(updatedVehicle);

      toast({
        title: "Success",
        description: "Driver information updated successfully!",
      });
      
      setIsEditMode(false);
    } catch (error) {
      console.error('Error updating driver:', error);
      toast({
        title: "Error",
        description: "Failed to update driver information.",
        variant: "destructive",
      });
    } finally {
      setDriverApprovalLoading(null);
    }
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setEditFormData({
      full_name: '',
      phone: '',
      email: '',
      license_number: '',
      vehicle_brand_model: '',
      vehicle_license_plate: '',
      vehicle_seat_count: 4,
      vehicle_has_ac: true
    });
  };

  const handleViewAllRides = async (driverId: string) => {
    setLoadingRides(true);
    try {
      const rides = await adminService.getAllDriverRides(driverId);
      setAllDriverRides(rides);
      setShowRidesModal(true);
    } catch (error) {
      console.error('Error loading driver rides:', error);
      toast({
        title: "Error",
        description: "Failed to load driver rides.",
        variant: "destructive",
      });
    } finally {
      setLoadingRides(false);
    }
  };

  // Helper function to get assigned driver from booking data
  const getAssignedDriver = (booking: Booking) => {
    if (!booking.assigned_driver_id || !booking.driver_name) return null;
    return {
      id: booking.assigned_driver_id.toString(),
      full_name: booking.driver_name,
      phone: booking.driver_phone || '',
      email: booking.driver_email || '',
      license_number: booking.driver_license || '',
      rating: booking.driver_rating,
      total_rides: booking.driver_total_rides,
      years_experience: booking.driver_experience,
      operation_start_time: booking.driver_start_time,
      operation_end_time: booking.driver_end_time,
      is_active: booking.driver_is_active || false,
      approval_status: booking.driver_approval_status as 'pending' | 'approved' | 'rejected' || 'pending'
    };
  };

  const ensureDriversLoaded = async () => {
    setLoadingDrivers(true);
    try {
      if (!selectedBooking || showAllDrivers) {
        // If no booking is selected OR toggle is set to show all drivers, load ALL drivers (not just active)
        const driversData = await adminService.getDrivers();
        setDrivers(driversData);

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

    const renderDrivers = () => {
    const filteredDrivers = drivers.filter(driver => {
      if (driverFilter === 'all') return true;
      return driver.approval_status === driverFilter;
    });

    return (
      <div className="space-y-4 sm:space-y-6">
        {/* Header - Mobile Optimized */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Driver Management</h2>
            <p className="text-sm text-gray-600 mt-1">Manage driver applications and approvals</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" size="sm" className="bg-white border-gray-300">
              <Users className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Export</span>
              <span className="sm:hidden">Export</span>
            </Button>
            <Button size="sm" className="bg-green-600 hover:bg-green-700">
              <Users className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Add Driver</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </div>
        </div>

        {/* Driver Statistics - Mobile Optimized */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-blue-700">Total Drivers</p>
                  <p className="text-lg sm:text-2xl font-bold text-blue-800">{drivers.length}</p>
                </div>
                <Users className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-yellow-700">Pending</p>
                  <p className="text-lg sm:text-2xl font-bold text-yellow-800">
                    {drivers.filter(d => d.approval_status === 'pending').length}
                  </p>
                </div>
                <AlertCircle className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-green-700">Approved</p>
                  <p className="text-lg sm:text-2xl font-bold text-green-800">
                    {drivers.filter(d => d.approval_status === 'approved').length}
                  </p>
                </div>
                <CheckCircle className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-red-700">Rejected</p>
                  <p className="text-lg sm:text-2xl font-bold text-red-800">
                    {drivers.filter(d => d.approval_status === 'rejected').length}
                  </p>
                </div>
                <XCircle className="h-6 w-6 sm:h-8 sm:w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters - Mobile Optimized */}
        <Card className="bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <Select value={driverFilter} onValueChange={(value: 'all' | 'pending' | 'approved' | 'rejected') => setDriverFilter(value)}>
                  <SelectTrigger className="w-full sm:w-48 bg-white border-gray-300">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Drivers</SelectItem>
                    <SelectItem value="pending">Pending Approval</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="bg-white border-gray-300"
                  onClick={() => setDriverFilter('all')}
                >
                  <Filter className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Clear</span>
                  <span className="sm:hidden">Clear</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Drivers List - Mobile Optimized */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-lg sm:text-xl">Drivers ({filteredDrivers.length})</CardTitle>
                <p className="text-sm text-gray-600 mt-1">Showing filtered results</p>
              </div>
              <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                {drivers.length} total
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : filteredDrivers.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No drivers found</p>
                <p className="text-sm mt-1">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredDrivers.map((driver) => (
                  <div key={driver.id} className="group relative bg-white border border-gray-200 rounded-lg p-3 sm:p-4 hover:shadow-md hover:border-blue-300 transition-all duration-200">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      {/* Driver Info Section */}
                      <div className="flex items-start gap-3 flex-1">
                        <div className="relative flex-shrink-0">
                          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-md">
                            <Users className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                          </div>
                          <div className={`absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center ${
                            driver.approval_status === 'approved' ? 'bg-green-500' :
                            driver.approval_status === 'pending' ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}>
                            {driver.approval_status === 'approved' ? (
                              <CheckCircle className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-white" />
                            ) : driver.approval_status === 'pending' ? (
                              <AlertCircle className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-white" />
                            ) : (
                              <XCircle className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-white" />
                            )}
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                            <h3 className="text-sm sm:text-base font-semibold text-gray-900 truncate">{driver.full_name}</h3>
                            <div className={`px-2 py-0.5 rounded-full text-xs font-medium self-start ${
                              driver.approval_status === 'approved' ? 'bg-green-100 text-green-700' :
                              driver.approval_status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {driver.approval_status === 'approved' ? '✅ Approved' :
                               driver.approval_status === 'pending' ? '⏳ Pending' :
                               '❌ Rejected'}
                            </div>
                          </div>
                          
                          {/* Mobile: Stacked layout, Desktop: Grid layout */}
                          <div className="space-y-1 sm:grid sm:grid-cols-2 sm:gap-4 sm:space-y-0">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5">
                                <Phone className="h-3 w-3 text-gray-400 flex-shrink-0" />
                                <span className="text-xs sm:text-sm text-gray-700 truncate">{driver.phone}</span>
                              </div>
                              {driver.email && (
                                <div className="flex items-center gap-1.5">
                                  <Mail className="h-3 w-3 text-gray-400 flex-shrink-0" />
                                  <span className="text-xs text-gray-600 truncate">{driver.email}</span>
                                </div>
                              )}
                            </div>
                            
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5">
                                <FileText className="h-3 w-3 text-gray-400 flex-shrink-0" />
                                <span className="text-xs sm:text-sm text-gray-700 truncate">{driver.license_number}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Star className="h-3 w-3 text-yellow-500 flex-shrink-0" />
                                <span className="text-xs text-gray-600">
                                  {driver.rating?.toFixed(1) || 'N/A'} • {driver.total_rides || 0} rides
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          {driver.approval_status === 'rejected' && driver.rejection_reason && (
                            <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs">
                              <p className="text-red-700 truncate">
                                <strong>Rejection:</strong> {driver.rejection_reason}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Action Buttons - Mobile Optimized */}
                      <div className="flex items-center justify-end gap-1.5 sm:ml-3">
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="h-9 w-9 sm:h-8 sm:w-8 p-0 bg-white hover:bg-blue-50 border-blue-200 text-blue-700"
                          onClick={() => {
                            setSelectedDriver(driver);
                            setShowDriverModal(true);
                            loadDriverDetails(driver.id);
                          }}
                        >
                          <Eye className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                        </Button>
                        
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="h-9 w-9 sm:h-8 sm:w-8 p-0 bg-white hover:bg-green-50 border-green-200 text-green-700"
                          onClick={() => {
                            setSelectedDriver(driver);
                            setShowDriverModal(true);
                            loadDriverDetails(driver.id);
                            handleEditDriver(driver);
                          }}
                        >
                          <Edit className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                        </Button>
                        
                        {driver.approval_status === 'pending' && (
                          <>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="h-9 w-9 sm:h-8 sm:w-8 p-0 bg-green-50 hover:bg-green-100 border-green-300 text-green-700"
                              onClick={() => handleApproveDriver(driver.id)}
                              disabled={driverApprovalLoading === driver.id}
                            >
                              {driverApprovalLoading === driver.id ? (
                                <div className="animate-spin rounded-full h-4 w-4 sm:h-3.5 sm:w-3.5 border-b-2 border-green-600"></div>
                              ) : (
                                <CheckCircle className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                              )}
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="h-9 w-9 sm:h-8 sm:w-8 p-0 bg-red-50 hover:bg-red-100 border-red-300 text-red-700"
                              onClick={() => {
                                setSelectedDriver(driver);
                                setShowRejectionModal(true);
                              }}
                              disabled={driverApprovalLoading === driver.id}
                            >
                              <XCircle className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Driver Details Modal - Mobile Optimized */}
        <Dialog open={showDriverModal} onOpenChange={(open) => {
          setShowDriverModal(open);
          if (!open) {
            setSelectedDriver(null);
            setDriverDocuments([]);
            setDriverBookings([]);
            setDriverVehicle(null);
            setLoadingDriverDetails(false);
            setIsEditMode(false);
            setEditFormData({
              full_name: '',
              phone: '',
              email: '',
              license_number: '',
              vehicle_brand_model: '',
              vehicle_license_plate: '',
              vehicle_seat_count: 4,
              vehicle_has_ac: true
            });
            setAllDriverRides([]);
            setShowRidesModal(false);
          }
        }}>
          <DialogContent className="max-w-4xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto p-4 sm:p-6">
            <DialogHeader className="pb-4">
              <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <User className="h-5 w-5" />
                <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                  <span>Driver Profile</span>
                  <span className="text-sm sm:text-base font-medium text-gray-600">- {selectedDriver?.full_name}</span>
                </div>
              </DialogTitle>
            </DialogHeader>
            {selectedDriver && (
              <div className="space-y-6">
                {/* Loading State */}
                {loadingDriverDetails && (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    <span className="ml-2 text-sm text-gray-600">Loading driver details...</span>
                  </div>
                )}

                {/* Basic Information - Mobile Optimized */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base sm:text-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span>Basic Information</span>
                      {!isEditMode && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditDriver(selectedDriver)}
                          className="text-blue-600 hover:text-blue-700 border-blue-200 self-start sm:self-auto"
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          <span className="hidden sm:inline">Edit</span>
                          <span className="sm:hidden">Edit Info</span>
                        </Button>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {isEditMode ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-gray-600">Full Name</label>
                            <Input
                              value={editFormData.full_name}
                              onChange={(e) => setEditFormData({...editFormData, full_name: e.target.value})}
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Phone</label>
                            <Input
                              value={editFormData.phone}
                              onChange={(e) => setEditFormData({...editFormData, phone: e.target.value})}
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Email</label>
                            <Input
                              value={editFormData.email}
                              onChange={(e) => setEditFormData({...editFormData, email: e.target.value})}
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">License Number</label>
                            <Input
                              value={editFormData.license_number}
                              onChange={(e) => setEditFormData({...editFormData, license_number: e.target.value})}
                              className="mt-1"
                            />
                          </div>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t">
                          <Button 
                            className="bg-blue-600 hover:bg-blue-700"
                            onClick={handleSaveDriverChanges}
                            disabled={driverApprovalLoading === selectedDriver.id}
                          >
                            {driverApprovalLoading === selectedDriver.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            ) : (
                              <CheckCircle className="h-4 w-4 mr-2" />
                            )}
                            <span className="hidden sm:inline">Save Changes</span>
                            <span className="sm:hidden">Save</span>
                          </Button>
                          <Button 
                            variant="outline"
                            onClick={handleCancelEdit}
                          >
                            <span className="hidden sm:inline">Cancel</span>
                            <span className="sm:hidden">Cancel</span>
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-600">Full Name</label>
                          <p className="text-sm font-semibold">{selectedDriver.full_name}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Phone</label>
                          <p className="text-sm font-semibold">{selectedDriver.phone}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Email</label>
                          <p className="text-sm font-semibold">{selectedDriver.email || 'Not provided'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">License Number</label>
                          <p className="text-sm font-semibold">{selectedDriver.license_number}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Years of Experience</label>
                          <p className="text-sm font-semibold">{selectedDriver.years_experience || 'Not specified'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Registration Date</label>
                          <p className="text-sm font-semibold">
                            {new Date(selectedDriver.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Performance Metrics - Mobile Optimized */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base sm:text-lg">Performance Metrics</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                      <div className="text-center p-3 sm:p-4 bg-blue-50 rounded-lg">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <Star className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500" />
                          <span className="text-lg sm:text-2xl font-bold text-blue-800">
                            {selectedDriver.rating?.toFixed(1) || 'N/A'}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600">Rating</p>
                      </div>
                      <div 
                        className="text-center p-3 sm:p-4 bg-green-50 rounded-lg cursor-pointer hover:bg-green-100 transition-colors duration-200"
                        onClick={() => handleViewAllRides(selectedDriver.id)}
                      >
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <Car className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                          <span className="text-lg sm:text-2xl font-bold text-green-800">
                            {selectedDriver.total_rides || 0}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600">Total Rides</p>
                        <p className="text-xs text-green-600 mt-1">Click to view all</p>
                      </div>
                      <div className="text-center p-3 sm:p-4 bg-purple-50 rounded-lg">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <ClockIcon className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600" />
                          <span className="text-xs sm:text-sm font-bold text-purple-800">
                            {selectedDriver.operation_start_time && selectedDriver.operation_end_time 
                              ? `${selectedDriver.operation_start_time} - ${selectedDriver.operation_end_time}`
                              : 'Not set'
                            }
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600">Operation Hours</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Vehicle Information - Mobile Optimized */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base sm:text-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Car className="h-4 w-4 sm:h-5 sm:w-5" />
                        <span>Vehicle Information</span>
                      </div>
                      {!isEditMode && driverVehicle && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditDriver(selectedDriver)}
                          className="text-blue-600 hover:text-blue-700 border-blue-200 self-start sm:self-auto"
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          <span className="hidden sm:inline">Edit</span>
                          <span className="sm:hidden">Edit Vehicle</span>
                        </Button>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {driverVehicle ? (
                      isEditMode ? (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium text-gray-600">Brand & Model</label>
                              <Input
                                value={editFormData.vehicle_brand_model}
                                onChange={(e) => setEditFormData({...editFormData, vehicle_brand_model: e.target.value})}
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium text-gray-600">License Plate</label>
                              <Input
                                value={editFormData.vehicle_license_plate}
                                onChange={(e) => setEditFormData({...editFormData, vehicle_license_plate: e.target.value})}
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium text-gray-600">Seat Count</label>
                              <Input
                                type="number"
                                value={editFormData.vehicle_seat_count}
                                onChange={(e) => setEditFormData({...editFormData, vehicle_seat_count: parseInt(e.target.value) || 4})}
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium text-gray-600">Air Conditioning</label>
                              <div className="mt-1">
                                <label className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={editFormData.vehicle_has_ac}
                                    onChange={(e) => setEditFormData({...editFormData, vehicle_has_ac: e.target.checked})}
                                    className="rounded"
                                  />
                                  <span className="text-sm">Available</span>
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-gray-600">Brand & Model</label>
                            <p className="text-sm font-semibold">{driverVehicle.brand_model}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">License Plate</label>
                            <p className="text-sm font-semibold">{driverVehicle.license_plate}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Seat Count</label>
                            <p className="text-sm font-semibold">{driverVehicle.seat_count} seats</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Air Conditioning</label>
                            <p className="text-sm font-semibold">
                              {driverVehicle.has_ac ? '✅ Available' : '❌ Not available'}
                            </p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Vehicle Type</label>
                            <p className="text-sm font-semibold capitalize">{driverVehicle.vehicle_type}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Status</label>
                            <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                              driverVehicle.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                            }`}>
                              {driverVehicle.is_active ? 'Active' : 'Inactive'}
                            </div>
                          </div>
                        </div>
                      )
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <Car className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>No vehicle information available</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Status & Approval - Mobile Optimized */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base sm:text-lg">Status & Approval</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-600">Approval Status</span>
                        <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                          selectedDriver.approval_status === 'approved' ? 'bg-green-100 text-green-700' :
                          selectedDriver.approval_status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {selectedDriver.approval_status === 'approved' ? '✅ Approved' :
                           selectedDriver.approval_status === 'pending' ? '⏳ Pending' :
                           '❌ Rejected'}
                        </div>
                      </div>
                      
                      {selectedDriver.approval_status === 'approved' && selectedDriver.approved_at && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-600">Approved On</span>
                          <span className="text-sm">
                            {new Date(selectedDriver.approved_at).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      
                      {selectedDriver.approval_status === 'rejected' && selectedDriver.rejection_reason && (
                        <div>
                          <span className="text-sm font-medium text-gray-600">Rejection Reason</span>
                          <p className="text-sm text-red-600 mt-1 p-3 bg-red-50 rounded-lg">
                            {selectedDriver.rejection_reason}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Documents - Mobile Optimized */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                      <FileTextIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                      <span>Documents ({driverDocuments.length})</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {driverDocuments.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <FileTextIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>No documents uploaded</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {driverDocuments.map((doc) => (
                          <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                <FileTextIcon className="h-5 w-5 text-blue-600" />
                              </div>
                              <div>
                                <p className="font-medium text-sm">{doc.file_name}</p>
                                <p className="text-xs text-gray-500 capitalize">
                                  {doc.document_type} • {new Date(doc.uploaded_at).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {doc.is_verified && (
                                <Badge variant="secondary" className="bg-green-100 text-green-700">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Verified
                                </Badge>
                              )}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={async () => {
                                  const url = await getFileUrlWithFallback(doc.file_url);
                                  if (url) {
                                    window.open(url, '_blank');
                                  } else {
                                    toast({
                                      title: "Error",
                                      description: "Could not generate file URL",
                                      variant: "destructive",
                                    });
                                  }
                                }}
                              >
                                <ExternalLink className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Recent Bookings - Mobile Optimized */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                      <Calendar className="h-4 w-4 sm:h-5 sm:w-5" />
                      <span>Recent Bookings ({driverBookings.length})</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {driverBookings.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>No bookings assigned yet</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {driverBookings.map((booking) => (
                          <div key={booking.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                <User className="h-5 w-5 text-green-600" />
                              </div>
                              <div>
                                <p className="font-medium text-sm">{booking.client_name}</p>
                                <p className="text-xs text-gray-500">
                                  {new Date(booking.trip_date).toLocaleDateString()} at {booking.trip_time}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className={
                                booking.status === 'completed' ? 'bg-green-100 text-green-700' :
                                booking.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                                'bg-gray-100 text-gray-700'
                              }>
                                {booking.status}
                              </Badge>
                              <span className="text-sm font-medium">
                                €{booking.total_price_eur}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Approval Actions - Mobile Optimized */}
                {selectedDriver.approval_status === 'pending' && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base sm:text-lg">Approval Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex flex-col sm:flex-row gap-3">
                        <Button 
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleApproveDriver(selectedDriver.id)}
                          disabled={driverApprovalLoading === selectedDriver.id}
                        >
                          {driverApprovalLoading === selectedDriver.id ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          ) : (
                            <CheckCircle className="h-4 w-4 mr-2" />
                          )}
                          <span className="hidden sm:inline">Approve Driver</span>
                          <span className="sm:hidden">Approve</span>
                        </Button>
                        <Button 
                          variant="outline" 
                          className="text-red-600 hover:text-red-700 border-red-200"
                          onClick={() => setShowRejectionModal(true)}
                          disabled={driverApprovalLoading === selectedDriver.id}
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          <span className="hidden sm:inline">Reject Driver</span>
                          <span className="sm:hidden">Reject</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Rejection Modal */}
        <Dialog open={showRejectionModal} onOpenChange={setShowRejectionModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Reject Driver</DialogTitle>
              <DialogDescription>
                Please provide a reason for rejecting this driver application.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Rejection Reason</label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg resize-none"
                  rows={4}
                  placeholder={t('enter_rejection_reason')}
                />
              </div>
              <div className="flex gap-2">
                <Button 
                  className="flex-1 bg-red-600 hover:bg-red-700"
                  onClick={() => selectedDriver && handleRejectDriver(selectedDriver.id)}
                  disabled={!rejectionReason.trim() || driverApprovalLoading === selectedDriver?.id}
                >
                  {driverApprovalLoading === selectedDriver?.id ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  ) : (
                    <XCircle className="h-4 w-4 mr-2" />
                  )}
                  Reject Driver
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => {
                    setShowRejectionModal(false);
                    setRejectionReason('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* All Rides Modal */}
        <Dialog open={showRidesModal} onOpenChange={setShowRidesModal}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Car className="h-5 w-5" />
                All Rides - {selectedDriver?.full_name}
              </DialogTitle>
              <DialogDescription>
                Complete history of all rides completed by this driver
              </DialogDescription>
            </DialogHeader>
            
            {loadingRides ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                <span className="ml-2 text-sm text-gray-600">Loading rides...</span>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Rides Summary */}
                <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-800">{allDriverRides.length}</div>
                        <div className="text-sm text-green-600">Total Rides</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-800">
                          €{allDriverRides.reduce((sum, ride) => sum + ride.total_price_eur, 0).toFixed(2)}
                        </div>
                        <div className="text-sm text-blue-600">Total Revenue</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-800">
                          {allDriverRides.filter(ride => ride.status === 'completed').length}
                        </div>
                        <div className="text-sm text-purple-600">Completed</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-800">
                          {allDriverRides.filter(ride => ride.status === 'cancelled').length}
                        </div>
                        <div className="text-sm text-orange-600">Cancelled</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Rides List */}
                {allDriverRides.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Car className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-medium mb-2">No rides found</h3>
                    <p className="text-sm">This driver hasn't completed any rides yet.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {allDriverRides.map((ride) => (
                      <Card key={ride.id} className="hover:shadow-md transition-shadow duration-200">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                                <User className="h-6 w-6 text-white" />
                              </div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-semibold text-gray-900">{ride.client_name}</h4>
                                  <Badge variant="secondary" className={
                                    ride.status === 'completed' ? 'bg-green-100 text-green-700' :
                                    ride.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                                    ride.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                    'bg-gray-100 text-gray-700'
                                  }>
                                    {ride.status}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                  <div className="flex items-center gap-1">
                                    <Calendar className="h-4 w-4" />
                                    {new Date(ride.trip_date).toLocaleDateString()}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <ClockIcon className="h-4 w-4" />
                                    {ride.trip_time}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <FileText className="h-4 w-4" />
                                    {ride.booking_id}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-bold text-green-600">
                                €{ride.total_price_eur}
                              </div>
                              <div className="text-xs text-gray-500">
                                {new Date(ride.created_at).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  };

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
                placeholder={t('search_bookings')}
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
              <div className="space-y-2">
                {filteredBookings.map((booking) => (
                  <div key={booking.id} className="group relative bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-all duration-200 hover:border-blue-300">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="relative">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-md">
                            <Calendar className="h-5 w-5 text-white" />
                          </div>
                          <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center ${
                            booking.status === 'completed' ? 'bg-green-500' :
                            booking.status === 'in_progress' ? 'bg-blue-500' :
                            booking.status === 'confirmed' ? 'bg-purple-500' :
                            booking.status === 'assigned' ? 'bg-indigo-500' :
                            booking.status === 'pending' ? 'bg-orange-500' :
                            'bg-red-500'
                          }`}>
                            {booking.status === 'completed' ? (
                              <CheckCircle className="h-2.5 w-2.5 text-white" />
                            ) : booking.status === 'in_progress' ? (
                              <Clock className="h-2.5 w-2.5 text-white" />
                            ) : booking.status === 'confirmed' ? (
                              <CheckCircle className="h-2.5 w-2.5 text-white" />
                            ) : booking.status === 'assigned' ? (
                              <User className="h-2.5 w-2.5 text-white" />
                            ) : booking.status === 'pending' ? (
                              <AlertCircle className="h-2.5 w-2.5 text-white" />
                            ) : (
                              <XCircle className="h-2.5 w-2.5 text-white" />
                            )}
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-semibold text-gray-900 truncate">{booking.booking_id}</h3>
                            <div className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              booking.status === 'completed' ? 'bg-green-100 text-green-700' :
                              booking.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                              booking.status === 'confirmed' ? 'bg-purple-100 text-purple-700' :
                              booking.status === 'assigned' ? 'bg-indigo-100 text-indigo-700' :
                              booking.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {booking.status === 'completed' ? '✅' :
                               booking.status === 'in_progress' ? '🔄' :
                               booking.status === 'confirmed' ? '✅' :
                               booking.status === 'assigned' ? '👤' :
                               booking.status === 'pending' ? '⏳' :
                               '❌'}
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-3 text-xs">
                            <div className="flex items-center gap-1.5">
                              <User className="h-3 w-3 text-gray-400 flex-shrink-0" />
                              <span className="text-gray-700 truncate">{booking.client_name}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <MapPin className="h-3 w-3 text-gray-400 flex-shrink-0" />
                              <span className="text-gray-600 truncate capitalize">{booking.ride_type.replace('-', ' ')}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-3 w-3 text-gray-400 flex-shrink-0" />
                              <span className="text-gray-600">{booking.trip_date}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                            <span>{booking.trip_time}</span>
                            {booking.flight_number && (
                              <span>• {booking.flight_number}</span>
                            )}
                            <span>• {booking.passenger_count} pax</span>
                          </div>
                          
                          {/* Additional Info Row */}
                          <div className="flex items-center justify-between mt-1">
                            <div className="flex items-center gap-3 text-xs">
                              {/* Payment Status */}
                              <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full ${
                                booking.payment_status === 'paid' ? 'bg-green-100 text-green-700' :
                                booking.payment_status === 'pending' ? 'bg-orange-100 text-orange-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                <CreditCard className="h-3 w-3" />
                                <span className="font-medium">{booking.payment_status === 'paid' ? 'Paid' : booking.payment_status === 'pending' ? 'Pending' : 'Failed'}</span>
                              </div>
                              
                              {/* Driver Assignment */}
                              {booking.assigned_driver_id ? (
                                <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                                  <User className="h-3 w-3" />
                                  <span className="font-medium">Driver Assigned</span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                                  <AlertCircle className="h-3 w-3" />
                                  <span className="font-medium">No Driver</span>
                                </div>
                              )}
                              
                              {/* Ride Completion */}
                              {booking.status === 'completed' && (
                                <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                                  <CheckCircle className="h-3 w-3" />
                                  <span className="font-medium">Completed</span>
                                </div>
                              )}
                            </div>
                            
                            {/* Fee Breakdown */}
                            <div className="text-right text-xs text-gray-500">
                              <div className="flex items-center gap-1">
                                <span>Fee: €{booking.reservation_fee_eur}</span>
                                <span>•</span>
                                <span>Cash: €{booking.cash_amount_eur}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 ml-3">
                        <div className="text-right">
                          <div className="text-base font-bold text-green-600">€{booking.total_price_eur}</div>
                          <div className="text-xs text-gray-500">Total</div>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <Dialog open={isBookingModalOpen} onOpenChange={handleBookingModalOpenChange}>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => {
                                  setSelectedBooking(booking);
                                  setIsBookingModalOpen(true);
                                }}
                                className="h-8 w-8 p-0 bg-white hover:bg-blue-50 border-blue-200 text-blue-700"
                              >
                                <Eye className="h-3.5 w-3.5" />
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
                                    <h3 className="font-semibold mb-3 flex items-center gap-2 text-blue-800">
                                      <MapPin className="h-4 w-4" />
                                      Transfer Details
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                      <div className="space-y-4">
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">Transfer Type</label>
                                          <p className="text-sm font-medium text-gray-900 capitalize">{selectedBooking.ride_type.replace('-', ' ')}</p>
                                        </div>
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">Trip Date & Time</label>
                                          <p className="text-sm text-gray-700">{selectedBooking.trip_date} at {selectedBooking.trip_time}</p>
                                        </div>
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">Passengers & Vehicles</label>
                                          <p className="text-sm text-gray-700">{selectedBooking.passenger_count} passengers • {selectedBooking.vehicle_count} vehicle(s)</p>
                                        </div>
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">From Location</label>
                                          <p className="text-sm text-gray-700">{selectedBooking.pickup_location}</p>
                                        </div>
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">To Location</label>
                                          <p className="text-sm text-gray-700">{selectedBooking.dropoff_location}</p>
                                        </div>
                                      </div>
                                      <div className="space-y-4">
                                        {selectedBooking.flight_number && (
                                          <div>
                                            <label className="text-xs font-medium text-gray-600">Flight Information</label>
                                            <div className="space-y-1">
                                              <p className="text-sm text-gray-700">Flight: {selectedBooking.flight_number}</p>
                                              <p className="text-sm text-gray-700">Time: {selectedBooking.flight_time}</p>
                                            </div>
                                          </div>
                                        )}
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">Nationality</label>
                                          <p className="text-sm text-gray-700">{selectedBooking.nationality}</p>
                                        </div>
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">Special Requests</label>
                                          <p className="text-sm text-gray-700">{selectedBooking.special_requests || 'None'}</p>
                                        </div>
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">Notes</label>
                                          <p className="text-sm text-gray-700">{selectedBooking.notes || 'None'}</p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Payment Information */}
                                  <div className="bg-green-50 p-4 rounded-lg">
                                    <h3 className="font-semibold mb-3 flex items-center gap-2 text-green-800">
                                      <CreditCard className="h-4 w-4" />
                                      Payment Information
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                      <div>
                                        <label className="text-xs font-medium text-gray-600">Total Amount</label>
                                        <p className="text-lg font-bold text-green-600">€{selectedBooking.total_price_eur}</p>
                                      </div>
                                      <div>
                                        <label className="text-xs font-medium text-gray-600">Reservation Fee</label>
                                        <p className="text-sm text-gray-700">€{selectedBooking.reservation_fee_eur}</p>
                                      </div>
                                      <div>
                                        <label className="text-xs font-medium text-gray-600">Cash Amount</label>
                                        <p className="text-sm text-gray-700">€{selectedBooking.cash_amount_eur}</p>
                                      </div>
                                      <div>
                                        <label className="text-xs font-medium text-gray-600">Payment Status</label>
                                        <Badge className={`${
                                          selectedBooking.payment_status === 'paid' ? 'bg-green-100 text-green-700' :
                                          selectedBooking.payment_status === 'pending' ? 'bg-orange-100 text-orange-700' :
                                          'bg-red-100 text-red-700'
                                        }`}>
                                          {selectedBooking.payment_status.toUpperCase()}
                                        </Badge>
                                      </div>
                                    </div>
                                    
                                    {/* Payment Details */}
                                    <div className="mt-4 pt-4 border-t border-green-200">
                                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">Payment Method</label>
                                          <p className="text-sm text-gray-700">
                                            {selectedBooking.payment_status === 'paid' ? 'Online Payment' : 'Pending Payment'}
                                          </p>
                                        </div>
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">Fee Percentage</label>
                                          <p className="text-sm text-gray-700">
                                            {((selectedBooking.reservation_fee_eur / selectedBooking.total_price_eur) * 100).toFixed(1)}%
                                          </p>
                                        </div>
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">Cash Percentage</label>
                                          <p className="text-sm text-gray-700">
                                            {((selectedBooking.cash_amount_eur / selectedBooking.total_price_eur) * 100).toFixed(1)}%
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Ride Completion Information */}
                                  {selectedBooking.status === 'completed' && (
                                    <div className="bg-green-50 p-4 rounded-lg">
                                      <h3 className="font-semibold mb-3 flex items-center gap-2 text-green-800">
                                        <CheckCircle className="h-4 w-4" />
                                        Ride Completion Details
                                      </h3>
                                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">Completion Status</label>
                                          <Badge className="bg-green-100 text-green-700">
                                            ✅ Completed
                                          </Badge>
                                        </div>
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">Trip Date</label>
                                          <p className="text-sm text-gray-700">{selectedBooking.trip_date}</p>
                                        </div>
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">Trip Time</label>
                                          <p className="text-sm text-gray-700">{selectedBooking.trip_time}</p>
                                        </div>
                                        <div>
                                          <label className="text-xs font-medium text-gray-600">Passengers</label>
                                          <p className="text-sm text-gray-700">{selectedBooking.passenger_count} people</p>
                                        </div>
                                      </div>
                                      
                                      {/* Completion Summary */}
                                      <div className="mt-4 pt-4 border-t border-green-200">
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center gap-4">
                                            <div className="text-center">
                                              <div className="text-lg font-bold text-green-600">€{selectedBooking.total_price_eur}</div>
                                              <div className="text-xs text-gray-600">Total Revenue</div>
                                            </div>
                                            <div className="text-center">
                                              <div className="text-lg font-bold text-blue-600">€{selectedBooking.reservation_fee_eur}</div>
                                              <div className="text-xs text-gray-600">Platform Fee</div>
                                            </div>
                                            <div className="text-center">
                                              <div className="text-lg font-bold text-purple-600">€{selectedBooking.cash_amount_eur}</div>
                                              <div className="text-xs text-gray-600">Driver Cash</div>
                                            </div>
                                          </div>
                                          <div className="text-right">
                                            <div className="text-sm font-medium text-green-700">✅ Ride Successfully Completed</div>
                                            <div className="text-xs text-gray-600">All payments processed</div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {/* Assigned Driver Information */}
                                  {selectedBooking.assigned_driver_id && (() => {
                                    const assignedDriver = getAssignedDriver(selectedBooking);
                                    return assignedDriver ? (
                                      <div className="bg-purple-50 p-4 rounded-lg">
                                        <h3 className="font-semibold mb-3 flex items-center gap-2 text-purple-800">
                                          <User className="h-4 w-4" />
                                          Assigned Driver
                                        </h3>
                                        <div className="flex items-center gap-4">
                                          <div className="w-12 h-12 bg-purple-200 rounded-full flex items-center justify-center">
                                            <User className="h-6 w-6 text-purple-600" />
                                          </div>
                                          <div className="flex-1">
                                            <p className="font-medium text-purple-800">
                                              {assignedDriver.full_name}
                                            </p>
                                            <p className="text-sm text-purple-600">
                                              {assignedDriver.phone}
                                            </p>
                                            <p className="text-xs text-purple-500">
                                              {assignedDriver.email}
                                            </p>
                                          </div>
                                          <div className="text-right">
                                            <div className="text-sm font-medium text-purple-800">
                                              ⭐ {assignedDriver.rating?.toFixed(1) || 'N/A'}
                                            </div>
                                            <div className="text-xs text-purple-600">
                                              {assignedDriver.total_rides || 0} rides
                                            </div>
                                          </div>
                                        </div>
                                        
                                        {/* Driver Details */}
                                        <div className="mt-4 pt-4 border-t border-purple-200">
                                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div>
                                              <label className="text-xs font-medium text-gray-600">License Number</label>
                                              <p className="text-sm text-gray-700">
                                                {assignedDriver.license_number}
                                              </p>
                                            </div>
                                            <div>
                                              <label className="text-xs font-medium text-gray-600">Experience</label>
                                              <p className="text-sm text-gray-700">
                                                {assignedDriver.years_experience || 0} years
                                              </p>
                                            </div>
                                            <div>
                                              <label className="text-xs font-medium text-gray-600">Operation Hours</label>
                                              <p className="text-sm text-gray-700">
                                                {assignedDriver.operation_start_time || 'N/A'} - {assignedDriver.operation_end_time || 'N/A'}
                                              </p>
                                            </div>
                                            <div>
                                              <label className="text-xs font-medium text-gray-600">Status</label>
                                              <Badge className={`${
                                                assignedDriver.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                              }`}>
                                                {assignedDriver.is_active ? 'Active' : 'Inactive'}
                                              </Badge>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                                        <div className="flex items-center gap-2">
                                          <AlertCircle className="h-4 w-4 text-yellow-600" />
                                          <p className="text-sm text-yellow-800">
                                            Driver information not available. Driver ID: {selectedBooking.assigned_driver_id}
                                          </p>
                                        </div>
                                      </div>
                                    );
                                  })()}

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
                                      
                                      {(selectedBooking.status === 'assigned' || selectedBooking.assigned_driver_id) && (
                                        <>
                                          <Button 
                                            className="flex-1 bg-blue-600 hover:bg-blue-700"
                                            onClick={async () => {
                                              await ensureDriversLoaded();
                                              setShowDriverAssignment(true);
                                              setSelectedDriverId('');
                                              setDriverSearchTerm('');
                                              setFilteredAvailableDrivers(availableDrivers);
                                            }}
                                            disabled={actionLoading !== null}
                                          >
                                            {actionLoading === 'assign' ? (
                                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                            ) : (
                                              <User className="h-4 w-4 mr-2" />
                                            )}
                                            {selectedBooking.assigned_driver_id ? 'Reassign Driver' : 'Assign Driver'}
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
                                        <h4 className="font-semibold text-blue-800">
                                          {selectedBooking.assigned_driver_id ? 'Reassign Driver' : 'Assign Driver'}
                                        </h4>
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
                                        {/* Current Driver Info (for reassignment) */}
                                        {selectedBooking.assigned_driver_id && (() => {
                                          const currentDriver = getAssignedDriver(selectedBooking);
                                          return currentDriver ? (
                                            <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg mb-3">
                                              <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                                                    <User className="h-4 w-4 text-orange-600" />
                                                  </div>
                                                  <div>
                                                    <p className="text-sm font-medium text-orange-800">Current Driver</p>
                                                    <p className="text-xs text-orange-600">
                                                      {currentDriver.full_name} • {currentDriver.phone}
                                                    </p>
                                                  </div>
                                                </div>
                                                <div className="text-xs text-orange-600">
                                                  ⭐ {currentDriver.rating?.toFixed(1) || 'N/A'}
                                                </div>
                                              </div>
                                            </div>
                                          ) : (
                                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg mb-3">
                                              <div className="flex items-center gap-2">
                                                <AlertCircle className="h-4 w-4 text-red-600" />
                                                <p className="text-sm text-red-800">
                                                  Current driver information not available
                                                </p>
                                              </div>
                                            </div>
                                          );
                                        })()}

                                        {/* Driver Search */}
                                        <div className="relative">
                                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                          <Input
                                            placeholder={t('search_drivers')}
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
                                            {selectedDriverId ? (selectedBooking.assigned_driver_id ? 'Confirm Reassignment' : 'Confirm Assignment') : 'Select a Driver First'}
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
                          
                          <Button variant="outline" size="sm" className="h-8 w-8 p-0 bg-white hover:bg-green-50 border-green-200 text-green-700">
                            <Edit className="h-3.5 w-3.5" />
                          </Button>
                          
                          <Button variant="outline" size="sm" className="h-8 w-8 p-0 bg-white hover:bg-gray-50 border-gray-200 text-gray-700">
                            <MoreHorizontal className="h-3.5 w-3.5" />
                          </Button>
                        </div>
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
          <div className="p-4 border-t space-y-2">
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={() => setShowStorageDiagnostic(!showStorageDiagnostic)}
            >
              <Database className="h-4 w-4 mr-2" />
              Storage Diagnostic
            </Button>
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={() => setShowFileUploadTest(!showFileUploadTest)}
            >
              <Upload className="h-4 w-4 mr-2" />
              Test File Upload
            </Button>
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={() => setShowDocumentUrlTest(!showDocumentUrlTest)}
            >
              <TestTube className="h-4 w-4 mr-2" />
              Test Document URLs
            </Button>
            <Button variant="outline" className="w-full" onClick={() => {
              logout();
              window.location.href = '/';
            }}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

                            {/* Main Content */}
                      <div className="lg:ml-64 min-h-screen">
                        <div className="p-6">
                          {showStorageDiagnostic ? (
                            <div className="space-y-6">
                              <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-bold">Storage Diagnostic</h2>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => setShowStorageDiagnostic(false)}
                                >
                                  <X className="h-4 w-4 mr-2" />
                                  Close Diagnostic
                                </Button>
                              </div>
                              <StorageDiagnostic />
                            </div>
                          ) : showFileUploadTest ? (
                            <div className="space-y-6">
                              <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-bold">File Upload Test</h2>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => setShowFileUploadTest(false)}
                                >
                                  <X className="h-4 w-4 mr-2" />
                                  Close Test
                                </Button>
                              </div>
                              <FileUploadTest />
                            </div>
                          ) : showDocumentUrlTest ? (
                            <div className="space-y-6">
                              <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-bold">Document URL Test</h2>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => setShowDocumentUrlTest(false)}
                                >
                                  <X className="h-4 w-4 mr-2" />
                                  Close Test
                                </Button>
                              </div>
                              <DocumentUrlTest />
                            </div>
                          ) : (
                            renderContent()
                          )}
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