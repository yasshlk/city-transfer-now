import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  Phone, 
  Mail, 
  FileText, 
  Star, 
  Car, 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  XCircle,
  Eye,
  Edit,
  MoreHorizontal,
  Shield,
  Award,
  TrendingUp,
  Calendar,
  Zap,
  Heart,
  Target,
  Globe,
  Award as AwardIcon,
  Clock as ClockIcon,
  MapPin as MapPinIcon,
  Car as CarIcon
} from 'lucide-react';
import { Driver } from '@/services/adminService';

interface EnhancedDriverCardProps {
  driver: Driver;
  onViewDetails?: (driver: Driver) => void;
  onEdit?: (driver: Driver) => void;
  onApprove?: (driverId: string) => void;
  onReject?: (driverId: string) => void;
  isLoading?: boolean;
  showActions?: boolean;
}

export function EnhancedDriverCard({ 
  driver, 
  onViewDetails, 
  onEdit, 
  onApprove, 
  onReject,
  isLoading = false,
  showActions = true 
}: EnhancedDriverCardProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'approved':
        return {
          color: 'green',
          bgGradient: 'from-green-50 to-emerald-50',
          borderColor: 'border-green-200',
          icon: CheckCircle,
          text: 'Approved',
          badgeClass: 'bg-green-100 text-green-700 border-green-200',
          statusClass: 'bg-green-500'
        };
      case 'pending':
        return {
          color: 'yellow',
          bgGradient: 'from-yellow-50 to-amber-50',
          borderColor: 'border-yellow-200',
          icon: AlertCircle,
          text: 'Pending',
          badgeClass: 'bg-yellow-100 text-yellow-700 border-yellow-200',
          statusClass: 'bg-yellow-500'
        };
      case 'rejected':
        return {
          color: 'red',
          bgGradient: 'from-red-50 to-rose-50',
          borderColor: 'border-red-200',
          icon: XCircle,
          text: 'Rejected',
          badgeClass: 'bg-red-100 text-red-700 border-red-200',
          statusClass: 'bg-red-500'
        };
      default:
        return {
          color: 'gray',
          bgGradient: 'from-gray-50 to-slate-50',
          borderColor: 'border-gray-200',
          icon: AlertCircle,
          text: 'Unknown',
          badgeClass: 'bg-gray-100 text-gray-700 border-gray-200',
          statusClass: 'bg-gray-500'
        };
    }
  };

  const statusConfig = getStatusConfig(driver.approval_status);
  const StatusIcon = statusConfig.icon;

  const getDriverLevel = (rating: number, totalRides: number) => {
    if (rating >= 4.8 && totalRides >= 100) return { level: 'Elite', color: 'purple', icon: Award };
    if (rating >= 4.5 && totalRides >= 50) return { level: 'Professional', color: 'blue', icon: Shield };
    if (rating >= 4.0 && totalRides >= 20) return { level: 'Experienced', color: 'green', icon: TrendingUp };
    return { level: 'New', color: 'gray', icon: Users };
  };

  const driverLevel = getDriverLevel(driver.rating || 0, driver.total_rides || 0);
  const LevelIcon = driverLevel.icon;

  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200 hover:shadow-lg transition-all duration-300 animate-pulse">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-300 rounded w-3/4"></div>
              <div className="h-3 bg-gray-300 rounded w-1/2"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`bg-gradient-to-br ${statusConfig.bgGradient} ${statusConfig.borderColor} hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] border-2`}>
      <CardContent className="p-6">
        {/* Header Section */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            {/* Driver Avatar with Status */}
            <div className="relative">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 rounded-full flex items-center justify-center shadow-lg">
                <Users className="h-7 w-7 text-white" />
              </div>
              <div className={`absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center ${statusConfig.statusClass} shadow-md`}>
                <StatusIcon className="h-3 w-3 text-white" />
              </div>
            </div>
            
            {/* Driver Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-bold text-gray-900">{driver.full_name}</h3>
                <Badge className={`${statusConfig.badgeClass} border`}>
                  {statusConfig.text}
                </Badge>
              </div>
              
              {/* Driver Level */}
              <div className="flex items-center gap-2">
                <LevelIcon className={`h-4 w-4 text-${driverLevel.color}-600`} />
                <span className={`text-sm font-medium text-${driverLevel.color}-700`}>
                  {driverLevel.level} Driver
                </span>
              </div>
            </div>
          </div>
          
          {/* Action Buttons */}
          {showActions && (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onViewDetails?.(driver)}
                className="h-8 w-8 p-0 hover:bg-blue-50"
              >
                <Eye className="h-4 w-4 text-blue-600" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit?.(driver)}
                className="h-8 w-8 p-0 hover:bg-green-50"
              >
                <Edit className="h-4 w-4 text-green-600" />
              </Button>
            </div>
          )}
        </div>

        {/* Contact Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-blue-500" />
              <span className="text-gray-700 font-medium">{driver.phone}</span>
            </div>
            {driver.email && (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-green-500" />
                <span className="text-gray-600">{driver.email}</span>
              </div>
            )}
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <FileText className="h-4 w-4 text-purple-500" />
              <span className="text-gray-700 font-medium">{driver.license_number}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Star className="h-4 w-4 text-yellow-500" />
              <span className="text-gray-600">
                {driver.rating?.toFixed(1) || 'N/A'} • {driver.total_rides || 0} rides
              </span>
            </div>
          </div>
        </div>

        {/* Driver Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3 text-center border border-white/20">
            <div className="flex items-center justify-center mb-1">
              <Star className="h-4 w-4 text-yellow-500" />
            </div>
            <div className="text-lg font-bold text-gray-800">
              {driver.rating?.toFixed(1) || 'N/A'}
            </div>
            <div className="text-xs text-gray-600">Rating</div>
          </div>
          
          <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3 text-center border border-white/20">
            <div className="flex items-center justify-center mb-1">
              <Car className="h-4 w-4 text-blue-500" />
            </div>
            <div className="text-lg font-bold text-gray-800">
              {driver.total_rides || 0}
            </div>
            <div className="text-xs text-gray-600">Rides</div>
          </div>
          
          <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3 text-center border border-white/20">
            <div className="flex items-center justify-center mb-1">
              <Clock className="h-4 w-4 text-green-500" />
            </div>
            <div className="text-lg font-bold text-gray-800">
              {driver.years_experience || 'N/A'}
            </div>
            <div className="text-xs text-gray-600">Experience</div>
          </div>
          
          <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3 text-center border border-white/20">
            <div className="flex items-center justify-center mb-1">
              <MapPin className="h-4 w-4 text-purple-500" />
            </div>
            <div className="text-lg font-bold text-gray-800">
              {driver.service_areas?.length ? 'Yes' : 'No'}
            </div>
            <div className="text-xs text-gray-600">Service Areas</div>
          </div>
        </div>

        {/* Languages Information */}
        {driver.languages && driver.languages.length > 0 && (
          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-4 mb-4 border border-purple-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Globe className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800">Languages</h4>
                <p className="text-sm text-gray-600">
                  {driver.languages.join(', ')}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons for Approval/Rejection */}
        {showActions && driver.approval_status === 'pending' && (
          <div className="flex gap-2 pt-4 border-t border-gray-200">
            <Button
              onClick={() => onApprove?.(driver.id)}
              className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Approve
            </Button>
            <Button
              variant="outline"
              onClick={() => onReject?.(driver.id)}
              className="flex-1 border-red-300 text-red-600 hover:bg-red-50"
            >
              <XCircle className="h-4 w-4 mr-2" />
              Reject
            </Button>
          </div>
        )}

        {/* Success/Rejection Messages */}
        {driver.approval_status === 'approved' && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-green-800">
                Driver approved and ready for assignments
              </span>
            </div>
          </div>
        )}
        
        {driver.approval_status === 'rejected' && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-600" />
              <span className="text-sm font-medium text-red-800">
                Application rejected
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
} 