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
  TestTube,
  CheckSquare,
  Square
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
import { EnhancedDriverCard } from '@/components/EnhancedDriverCard';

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
  const [showDriverDocuments, setShowDriverDocuments] = useState(false);
  const [selectedDriverForDocuments, setSelectedDriverForDocuments] = useState<Driver | null>(null);
  const [driverBookings, setDriverBookings] = useState<DriverBooking[]>([]);
  const [showDriverBookings, setShowDriverBookings] = useState(false);
  const [driverVehicle, setDriverVehicle] = useState<DriverVehicle | null>(null);
  const [showDriverVehicle, setShowDriverVehicle] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<Driver>>({});
  const [vehicleFormData, setVehicleFormData] = useState<Partial<DriverVehicle>>({});

  // Multiple select state for bookings
  const [selectedBookings, setSelectedBookings] = useState<Set<number>>(new Set());
  const [selectAllBookings, setSelectAllBookings] = useState(false);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [showBulkActions, setShowBulkActions] = useState(false);

  const [loadingDriverDetails, setLoadingDriverDetails] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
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
    
    const message = `Hi ${selectedBooking.client_name}, regarding your booking ${selectedBooking.booking_id}.`;
    const whatsappUrl = `https://wa.me/${selectedBooking.whatsapp_number}?text=${encodeURIComponent(message)}`;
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
      email: driver.email,
      license_number: driver.license_number,
    });
    setVehicleFormData({
      brand_model: driverVehicle?.brand_model || '',
      license_plate: driverVehicle?.license_plate || '',
      seat_count: driverVehicle?.seat_count || 4,
      has_ac: driverVehicle?.has_ac || true,
    });
    setIsEditMode(true);
  };

  const handleSaveDriverChanges = async () => {
    if (!selectedDriver) return;
    
    setDriverApprovalLoading(selectedDriver.id);
    try {
      // Update driver information
      const updateData = {
        full_name: editFormData.full_name,
        phone: editFormData.phone,
        email: editFormData.email,
        license_number: editFormData.license_number,
      };

      await adminService.updateDriverInfo(selectedDriver.id, updateData);

      // Update vehicle information if available
      if (driverVehicle && vehicleFormData.brand_model) {
        await adminService.updateDriverVehicle(driverVehicle.id, {
          brand_model: vehicleFormData.brand_model,
          license_plate: vehicleFormData.license_plate || '',
          seat_count: vehicleFormData.seat_count || 4,
          has_ac: vehicleFormData.has_ac || true,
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
    });
    setVehicleFormData({
      brand_model: '',
      license_plate: '',
      seat_count: 4,
      has_ac: true,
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

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'completed':
        return 'default';
      case 'confirmed':
        return 'secondary';
      case 'pending':
        return 'outline';
      case 'cancelled':
        return 'destructive';
      default:
        return 'outline';
    }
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
                <Button variant="outline" size="sm" className="bg-white border-gray-300">
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
                <Button variant="outline" size="sm" className="bg-white border-gray-300">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Driver List */}
        <Card className="bg-white shadow-sm border-gray-200">
          <CardContent className="p-4">
            {loadingDrivers ? (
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
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredDrivers.map((driver) => (
                  <EnhancedDriverCard
                    key={driver.id}
                    driver={driver}
                    onViewDetails={(driver) => {
                      setSelectedDriver(driver);
                      setShowDriverModal(true);
                      loadDriverDetails(driver.id);
                    }}
                    onEdit={(driver) => {
                      setSelectedDriver(driver);
                      setShowDriverModal(true);
                      loadDriverDetails(driver.id);
                      handleEditDriver(driver);
                    }}
                    onApprove={handleApproveDriver}
                    onReject={(driverId) => {
                      setSelectedDriver(drivers.find(d => d.id === driverId) || null);
                      setShowRejectionModal(true);
                    }}
                    showActions={true}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Driver Details Modal */}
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
            });
            setVehicleFormData({
              brand_model: '',
              license_plate: '',
              seat_count: 4,
              has_ac: true,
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

                {/* Basic Information */}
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
                  <CardContent className="space-y-4">
                    {/* Driver details content would go here */}
                    <p className="text-gray-600">Driver details loading...</p>
                  </CardContent>
                </Card>
                          </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Booking Details Modal */}
        <Dialog open={isBookingModalOpen} onOpenChange={handleBookingModalOpenChange}>
          <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Booking Details
                {selectedBooking && (
                  <span className="text-sm font-medium text-gray-600">
                    - #{selectedBooking.booking_id}
                  </span>
                )}
              </DialogTitle>
            </DialogHeader>
            {selectedBooking && (
              <div className="space-y-6">
                {/* Customer Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Customer Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                        <label className="text-sm font-medium text-gray-600">Name</label>
                        <p className="text-sm font-semibold">{selectedBooking.client_name}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Phone</label>
                        <p className="text-sm font-semibold">{selectedBooking.whatsapp_number}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">Email</label>
                        <p className="text-sm font-semibold">{selectedBooking.email || 'Not provided'}</p>
                        </div>
                        <div>
                        <label className="text-sm font-medium text-gray-600">Nationality</label>
                        <p className="text-sm font-semibold">{selectedBooking.nationality}</p>
                        </div>
                        </div>
                  </CardContent>
                </Card>

                {/* Trip Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Trip Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                        <label className="text-sm font-medium text-gray-600">Transfer Type</label>
                        <p className="text-sm font-semibold capitalize">{selectedBooking.ride_type.replace('-', ' ')}</p>
                            </div>
                            <div>
                        <label className="text-sm font-medium text-gray-600">Trip Date & Time</label>
                        <p className="text-sm font-semibold">{selectedBooking.trip_date} at {selectedBooking.trip_time}</p>
                            </div>
                            <div>
                        <label className="text-sm font-medium text-gray-600">Passengers & Vehicles</label>
                        <p className="text-sm font-semibold">{selectedBooking.passenger_count} passengers • {selectedBooking.vehicle_count} vehicle(s)</p>
                            </div>
                            <div>
                        <label className="text-sm font-medium text-gray-600">From Location</label>
                        <p className="text-sm font-semibold">{selectedBooking.pickup_location}</p>
                              </div>
                          <div>
                        <label className="text-sm font-medium text-gray-600">To Location</label>
                        <p className="text-sm font-semibold">{selectedBooking.dropoff_location}</p>
                          </div>
                      {selectedBooking.flight_number && (
                          <div>
                          <label className="text-sm font-medium text-gray-600">Flight Information</label>
                          <p className="text-sm font-semibold">{selectedBooking.flight_number} at {selectedBooking.flight_time}</p>
                          </div>
                      )}
                          </div>
                    {selectedBooking.special_requests && (
                          <div>
                        <label className="text-sm font-medium text-gray-600">Special Requests</label>
                        <p className="text-sm text-gray-700">{selectedBooking.special_requests}</p>
                      </div>
                    )}
                    {selectedBooking.notes && (
                        <div>
                        <label className="text-sm font-medium text-gray-600">Notes</label>
                        <p className="text-sm text-gray-700">{selectedBooking.notes}</p>
                        </div>
                      )}
                  </CardContent>
                </Card>

                {/* Payment Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      Payment Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Total Amount</label>
                        <p className="text-lg font-bold text-green-600">€{selectedBooking.total_price_eur}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Reservation Fee</label>
                        <p className="text-sm font-semibold">€{selectedBooking.reservation_fee_eur}</p>
                              </div>
                              <div>
                        <label className="text-sm font-medium text-gray-600">Cash Amount</label>
                        <p className="text-sm font-semibold">€{selectedBooking.cash_amount_eur}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                      <label className="text-sm font-medium text-gray-600">Payment Status</label>
                      <Badge variant={selectedBooking.payment_status === 'paid' ? 'default' : selectedBooking.payment_status === 'pending' ? 'secondary' : 'destructive'}>
                        {selectedBooking.payment_status.toUpperCase()}
                                </Badge>
                            </div>
                  </CardContent>
                </Card>

                {/* Booking Status */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Booking Status
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                            <div className="flex items-center gap-2">
                      <Badge variant={getStatusVariant(selectedBooking.status)}>
                        {selectedBooking.status}
                              </Badge>
                      <span className="text-sm text-gray-600">
                        Created on {new Date(selectedBooking.created_at).toLocaleDateString()}
                              </span>
                            </div>
                  </CardContent>
                </Card>

                {/* Actions */}
                  <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Actions
                    </CardTitle>
                    </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                        <Button 
                        variant="outline" 
                        onClick={handleContactCustomer}
                        className="flex items-center gap-2"
                      >
                        <Phone className="h-4 w-4" />
                        Contact Customer
                        </Button>
                      {selectedBooking.status === 'pending' && (
                        <Button 
                          variant="outline" 
                          onClick={handleCancelBooking}
                          className="flex items-center gap-2 text-red-600 hover:text-red-700"
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel Booking
                        </Button>
                      )}
                      {selectedBooking.status === 'assigned' && (
                        <Button 
                          onClick={handleCompleteBooking}
                          className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Mark Complete
                        </Button>
                      )}
                      </div>
                    </CardContent>
                  </Card>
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
          {showBulkActions && (
            <div className="flex gap-2 mr-4">
                <Button 
                variant="outline" 
                size="sm"
                onClick={() => handleBulkStatusUpdate('confirmed')}
                disabled={bulkActionLoading}
                className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
              >
                {bulkActionLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600 mr-2"></div>
                ) : (
                  <CheckCircle className="h-4 w-4 mr-2" />
                )}
                Confirm ({selectedBookings.size})
                </Button>
                <Button 
                  variant="outline" 
                size="sm"
                onClick={() => handleBulkStatusUpdate('completed')}
                disabled={bulkActionLoading}
                className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
              >
                {bulkActionLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                ) : (
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                )}
                Complete ({selectedBookings.size})
                </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleBulkDelete}
                disabled={bulkActionLoading}
                className="bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
              >
                {bulkActionLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600 mr-2"></div>
                ) : (
                  <Trash2 className="h-4 w-4 mr-2" />
                )}
                Delete ({selectedBookings.size})
              </Button>
              </div>
            )}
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
              <Button variant="outline" size="sm" onClick={handleSelectAllBookings}>
                {selectAllBookings ? (
                  <CheckSquare className="h-4 w-4 mr-2" />
                ) : (
                  <Square className="h-4 w-4 mr-2" />
                )}
                Select All
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Bookings List */}
      <div className="space-y-4">
                {filteredBookings.map((booking) => (
          <Card key={booking.id} className="bg-white shadow-sm border-gray-200">
            <CardContent className="p-4">
                                              <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedBookings.has(booking.id)}
                    onChange={() => handleSelectBooking(booking.id)}
                    className="h-4 w-4 text-blue-600 rounded border-gray-300"
                  />
                                                <div>
                    <h3 className="font-semibold text-gray-900">
                      Booking #{booking.id}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {booking.pickup_location} → {booking.dropoff_location}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(booking.trip_date).toLocaleDateString()} at {booking.trip_time}
                    </p>
                                                      </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                  <Badge variant={getStatusVariant(booking.status)}>
                    {booking.status}
                  </Badge>
                  <Button variant="outline" size="sm" onClick={() => {
                    setSelectedBooking(booking);
                    handleBookingModalOpenChange(true);
                  }}>
                    View Details
                                          </Button>
                                        </div>
                                      </div>
          </CardContent>
        </Card>
        ))}
      </div>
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

  // Bulk action functions for bookings
  const handleSelectBooking = (bookingId: number) => {
    const newSelected = new Set(selectedBookings);
    if (newSelected.has(bookingId)) {
      newSelected.delete(bookingId);
    } else {
      newSelected.add(bookingId);
    }
    setSelectedBookings(newSelected);
    setShowBulkActions(newSelected.size > 0);
  };

  const handleSelectAllBookings = () => {
    if (selectAllBookings) {
      setSelectedBookings(new Set());
      setSelectAllBookings(false);
      setShowBulkActions(false);
    } else {
      const allBookingIds = new Set(filteredBookings.map(booking => booking.id));
      setSelectedBookings(allBookingIds);
      setSelectAllBookings(true);
      setShowBulkActions(true);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedBookings.size === 0) return;
    
    const confirmed = window.confirm(`Are you sure you want to delete ${selectedBookings.size} booking(s)? This action cannot be undone.`);
    if (!confirmed) return;

    setBulkActionLoading(true);
    try {
      const deletePromises = Array.from(selectedBookings).map(bookingId => 
        adminService.cancelBooking(bookingId.toString())
      );
      
      await Promise.all(deletePromises);
      
      // Refresh bookings
      const updatedBookings = await adminService.getBookings();
      setBookings(updatedBookings);
      
      // Clear selection
      setSelectedBookings(new Set());
      setSelectAllBookings(false);
      setShowBulkActions(false);
      
      toast({
        title: "Success",
        description: `Successfully deleted ${selectedBookings.size} booking(s).`,
        variant: "default",
      });
    } catch (error) {
      console.error('Error deleting bookings:', error);
      toast({
        title: "Error",
        description: "Failed to delete some bookings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleBulkStatusUpdate = async (newStatus: 'confirmed' | 'cancelled' | 'completed') => {
    if (selectedBookings.size === 0) return;
    
    const statusText = {
      confirmed: 'confirm',
      cancelled: 'cancel',
      completed: 'complete'
    }[newStatus];
    
    const confirmed = window.confirm(`Are you sure you want to ${statusText} ${selectedBookings.size} booking(s)?`);
    if (!confirmed) return;

    setBulkActionLoading(true);
    try {
      const updatePromises = Array.from(selectedBookings).map(bookingId => 
        adminService.updateBookingStatus(bookingId.toString(), newStatus)
      );
      
      await Promise.all(updatePromises);
      
      // Refresh bookings
      const updatedBookings = await adminService.getBookings();
      setBookings(updatedBookings);
      
      // Clear selection
      setSelectedBookings(new Set());
      setSelectAllBookings(false);
      setShowBulkActions(false);
      
      toast({
        title: "Success",
        description: `Successfully updated ${selectedBookings.size} booking(s) to ${newStatus}.`,
        variant: "default",
      });
    } catch (error) {
      console.error('Error updating bookings:', error);
      toast({
        title: "Error",
        description: "Failed to update some bookings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setBulkActionLoading(false);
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