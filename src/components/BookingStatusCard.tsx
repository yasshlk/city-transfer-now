import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  CreditCard, 
  Phone, 
  Mail,
  RefreshCw,
  Calendar,
  MapPin,
  Users,
  Plane
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { redirectToSecureCheckout } from '@/lib/secureStripe';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import { logger } from '@/lib/logger';

interface BookingStatusCardProps {
  bookingId: string;
  bookingDetails: {
    clientName: string;
    whatsappNumber: string;
    email?: string;
    rideType: string;
    pickupLocation: string;
    dropoffLocation: string;
    date: string;
    time: string;
    passengerCount: number;
    totalPrice: number;
    reservationFee: number;
    currency: string;
    paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
    status: 'pending' | 'confirmed' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
    stripeSessionId?: string;
  };
  onClose?: () => void;
}

export const BookingStatusCard: React.FC<BookingStatusCardProps> = ({
  bookingId,
  bookingDetails,
  onClose
}) => {
  const { t } = useLanguage();
  const [isRetryingPayment, setIsRetryingPayment] = useState(false);

  const getStatusIcon = () => {
    switch (bookingDetails.paymentStatus) {
      case 'paid':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case 'failed':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Clock className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = () => {
    switch (bookingDetails.paymentStatus) {
      case 'paid':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = () => {
    switch (bookingDetails.paymentStatus) {
      case 'paid':
        return 'Payment Completed';
      case 'pending':
        return 'Payment Pending';
      case 'failed':
        return 'Payment Failed';
      default:
        return 'Payment Unknown';
    }
  };

  const handleRetryPayment = async () => {
    if (!bookingDetails.stripeSessionId) {
      toast({
        title: 'Payment Error',
        description: 'No payment session found. Please contact support.',
        variant: 'destructive',
      });
      return;
    }

    setIsRetryingPayment(true);
    try {
      logger.info('Retrying payment for booking', { bookingId, sessionId: bookingDetails.stripeSessionId });
      
      const { error } = await redirectToSecureCheckout(bookingDetails.stripeSessionId);
      
      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      logger.error('Payment retry failed', { error });
      toast({
        title: 'Payment Error',
        description: error instanceof Error ? error.message : 'Failed to retry payment. Please contact support.',
        variant: 'destructive',
      });
    } finally {
      setIsRetryingPayment(false);
    }
  };

  const handleContactSupport = () => {
    const message = `Hi, I need help with my booking ${bookingId}. Payment status: ${bookingDetails.paymentStatus}`;
    const whatsappUrl = `https://wa.me/+905000000000?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg border-2">
      <CardHeader className="text-center pb-4 border-b">
        <div className="flex items-center justify-center gap-2 mb-2">
          {getStatusIcon()}
          <CardTitle className="text-xl font-bold">Booking Status</CardTitle>
        </div>
        <Badge className={`${getStatusColor()} font-medium`}>
          {getStatusText()}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-6 pt-6">
        {/* Booking ID */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="font-medium text-gray-700">Booking ID:</span>
            <span className="font-mono text-sm bg-white px-2 py-1 rounded border">
              {bookingId}
            </span>
          </div>
        </div>

        {/* Booking Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">Passengers:</span>
              <span className="font-medium">{bookingDetails.passengerCount}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">Date:</span>
              <span className="font-medium">{bookingDetails.date}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">Time:</span>
              <span className="font-medium">{bookingDetails.time}</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
              <div className="text-sm">
                <div className="text-gray-600">From:</div>
                <div className="font-medium">{bookingDetails.pickupLocation}</div>
              </div>
            </div>
            
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
              <div className="text-sm">
                <div className="text-gray-600">To:</div>
                <div className="font-medium">{bookingDetails.dropoffLocation}</div>
              </div>
            </div>
            
            {bookingDetails.rideType.includes('airport') && (
              <div className="flex items-center gap-2">
                <Plane className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-600">Airport Transfer</span>
              </div>
            )}
          </div>
        </div>

        {/* Payment Information */}
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 mb-3">
            <CreditCard className="h-4 w-4 text-blue-600" />
            <span className="font-medium text-blue-800">Payment Details</span>
          </div>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Price:</span>
              <span className="font-medium">{bookingDetails.currency} {bookingDetails.totalPrice}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Reservation Fee (10%):</span>
              <span className="font-medium">{bookingDetails.currency} {bookingDetails.reservationFee}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Cash to Driver (90%):</span>
              <span className="font-medium">{bookingDetails.currency} {bookingDetails.totalPrice - bookingDetails.reservationFee}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {bookingDetails.paymentStatus === 'pending' && (
          <div className="space-y-3">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Your booking has been saved but payment is pending. Complete the payment to confirm your transfer.
              </AlertDescription>
            </Alert>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={handleRetryPayment}
                disabled={isRetryingPayment}
                className="flex-1"
              >
                {isRetryingPayment ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4 mr-2" />
                    Complete Payment
                  </>
                )}
              </Button>
              
              <Button 
                variant="outline" 
                onClick={handleContactSupport}
                className="flex-1"
              >
                <Phone className="h-4 w-4 mr-2" />
                Contact Support
              </Button>
            </div>
          </div>
        )}

        {bookingDetails.paymentStatus === 'paid' && (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Payment completed successfully! We'll contact you shortly to confirm your transfer details.
            </AlertDescription>
          </Alert>
        )}

        {bookingDetails.paymentStatus === 'failed' && (
          <div className="space-y-3">
            <Alert className="border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                Payment failed. Please try again or contact support for assistance.
              </AlertDescription>
            </Alert>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={handleRetryPayment}
                disabled={isRetryingPayment}
                className="flex-1"
              >
                {isRetryingPayment ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4 mr-2" />
                    Retry Payment
                  </>
                )}
              </Button>
              
              <Button 
                variant="outline" 
                onClick={handleContactSupport}
                className="flex-1"
              >
                <Phone className="h-4 w-4 mr-2" />
                Contact Support
              </Button>
            </div>
          </div>
        )}

        {/* Contact Information */}
        <div className="text-center text-sm text-gray-600">
          <p>Need help? Contact us via WhatsApp or email</p>
          <div className="flex justify-center gap-4 mt-2">
            <Button variant="ghost" size="sm" onClick={handleContactSupport}>
              <Phone className="h-4 w-4 mr-1" />
              WhatsApp
            </Button>
            <Button variant="ghost" size="sm" onClick={() => window.open('mailto:support@citytransfer.com')}>
              <Mail className="h-4 w-4 mr-1" />
              Email
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BookingStatusCard; 