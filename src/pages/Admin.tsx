import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
  Trash2
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { adminService, Driver, Booking, DashboardStats } from '@/services/adminService';
import { useToast } from '@/hooks/use-toast';

const Admin = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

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
            const stats = await adminService.getDashboardStats();
            setDashboardStats(stats);
            break;
          }
          case 'drivers': {
            const driversData = await adminService.getDrivers();
            setDrivers(driversData);
            break;
          }
          case 'bookings': {
            const bookingsData = await adminService.getBookings();
            setBookings(bookingsData);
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
                        <h3 className="font-semibold">{driver.first_name} {driver.last_name}</h3>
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
                        driver.status === 'active' ? 'bg-green-100 text-green-700' :
                        driver.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {driver.status}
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
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Calendar className="h-4 w-4 mr-2" />
          View All
        </Button>
      </div>
      
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Recent Bookings ({bookings.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {bookings.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No bookings found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Calendar className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{booking.booking_id}</h3>
                        <p className="text-sm text-gray-500">{booking.client_name}</p>
                        <p className="text-sm text-gray-600">{booking.ride_type} • {booking.passenger_count} passengers</p>
                        <p className="text-xs text-gray-400">{booking.trip_date} at {booking.trip_time}</p>
                      </div>
                    </div>
                                      <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="text-sm font-medium">€{booking.total_price_eur}</div>
                      <div className="text-xs text-gray-500">Amount</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-medium">{booking.passenger_count}</div>
                      <div className="text-xs text-gray-500">Passengers</div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                      booking.status === 'completed' ? 'bg-green-100 text-green-700' :
                      booking.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      booking.status === 'confirmed' ? 'bg-purple-100 text-purple-700' :
                      booking.status === 'assigned' ? 'bg-indigo-100 text-indigo-700' :
                      booking.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {booking.status}
                    </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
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