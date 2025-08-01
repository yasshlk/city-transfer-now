import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  CreditCard, 
  Shield, 
  CheckCircle, 
  AlertCircle, 
  Info, 
  Clock, 
  Users,
  MapPin,
  Calendar,
  Plane,
  Car
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import PaymentProcessor from './PaymentProcessor';
import { BookingFormData } from '@/types/booking';

interface EnhancedPaymentFlowProps {
  formData: BookingFormData;
  currentPrice: number;
  currency: string;
  onPaymentSuccess?: () => void;
  onPaymentError?: (error: string) => void;
  onBack?: () => void;
}

export const EnhancedPaymentFlow: React.FC<EnhancedPaymentFlowProps> = ({
  formData,
  currentPrice,
  currency,
  onPaymentSuccess,
  onPaymentError,
  onBack
}) => {
  const { t } = useLanguage();
  const [showPayment, setShowPayment] = useState(false);
  const [bookingId, setBookingId] = useState<number | null>(null);

  const reservationFee = currentPrice * 0.1; // 10% reservation fee
  const cashAmount = currentPrice * 0.9; // 90% paid to driver

  const getRideTypeIcon = () => {
    switch (formData.rideType) {
      case 'airport-pickup':
      case 'airport-dropoff':
        return <Plane className="h-5 w-5" />;
      case 'city-to-city':
        return <MapPin className="h-5 w-5" />;
      default:
        return <Car className="h-5 w-5" />;
    }
  };

  const getRideTypeLabel = () => {
    switch (formData.rideType) {
      case 'airport-pickup':
        return t('airport_pickup');
      case 'airport-dropoff':
        return t('airport_dropoff');
      case 'city-to-city':
        return t('city_to_city');
      default:
        return t('transfer');
    }
  };

  const handleProceedToPayment = async () => {
    // Here you would typically create the booking first
    // For now, we'll simulate a booking ID
    const mockBookingId = Date.now();
    setBookingId(mockBookingId);
    setShowPayment(true);
  };

  const handlePaymentSuccess = () => {
    onPaymentSuccess?.();
  };

  const handlePaymentError = (error: string) => {
    onPaymentError?.(error);
  };

  if (showPayment && bookingId) {
    return (
      <PaymentProcessor
        bookingId={bookingId}
        reservationFee={reservationFee}
        currency={currency}
        bookingDetails={{
          pickupLocation: formData.pickupLocation,
          dropoffLocation: formData.dropoffLocation,
          clientName: formData.clientName,
          whatsappNumber: formData.whatsappNumber,
          rideType: formData.rideType,
          passengerCount: formData.passengerCount,
          date: formData.date,
          time: formData.time,
        }}
        onPaymentSuccess={handlePaymentSuccess}
        onPaymentError={handlePaymentError}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Booking Summary */}
      <Card className="bg-gradient-to-br from-blue-50 to-green-50 border-0 shadow-lg">
        <CardHeader className="text-center pb-4">
          <CardTitle className="flex items-center justify-center gap-2 text-xl">
            {getRideTypeIcon()}
            {getRideTypeLabel()}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Trip Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-blue-600" />
                <span className="font-medium">{t('pickup_location')}</span>
              </div>
              <p className="text-gray-700">{formData.pickupLocation}</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-green-600" />
                <span className="font-medium">{t('dropoff_location')}</span>
              </div>
              <p className="text-gray-700">{formData.dropoffLocation}</p>
            </div>
          </div>

          {/* Trip Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
            <div className="text-center">
              <Calendar className="h-5 w-5 mx-auto text-blue-600 mb-1" />
              <p className="text-xs text-gray-600">{t('travel_date')}</p>
              <p className="text-sm font-medium">{formData.date}</p>
            </div>
            
            <div className="text-center">
              <Clock className="h-5 w-5 mx-auto text-green-600 mb-1" />
              <p className="text-xs text-gray-600">{t('time')}</p>
              <p className="text-sm font-medium">{formData.time}</p>
            </div>
            
            <div className="text-center">
              <Users className="h-5 w-5 mx-auto text-purple-600 mb-1" />
              <p className="text-xs text-gray-600">{t('passengers')}</p>
              <p className="text-sm font-medium">{formData.passengerCount}</p>
            </div>
            
            <div className="text-center">
              <Car className="h-5 w-5 mx-auto text-orange-600 mb-1" />
              <p className="text-xs text-gray-600">{t('vehicles')}</p>
              <p className="text-sm font-medium">{formData.passengerCount > 4 ? '2' : '1'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Price Breakdown */}
      <Card className="border-2 border-blue-200">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center justify-center gap-2">
            <CreditCard className="h-5 w-5 text-blue-600" />
            {t('price_breakdown')}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-sm font-medium">{t('reservation_fee')}</span>
              </div>
              <div className="text-right">
                <span className="font-semibold">{reservationFee.toFixed(2)} {currency}</span>
                <p className="text-xs text-gray-500">{t('paid_now')}</p>
              </div>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium">{t('pay_cash_driver')}</span>
              </div>
              <div className="text-right">
                <span className="font-semibold text-green-600">{cashAmount.toFixed(2)} {currency}</span>
                <p className="text-xs text-gray-500">{t('paid_to_driver')}</p>
              </div>
            </div>
          </div>

          <div className="border-t pt-4">
            <div className="flex justify-between items-center">
              <span className="font-bold text-lg">{t('total_price')}</span>
              <span className="font-bold text-2xl text-blue-600">{currentPrice.toFixed(2)} {currency}</span>
            </div>
          </div>

          {/* Security Notice */}
          <Alert className="bg-blue-50 border-blue-200">
            <Shield className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              {t('payment_note')}
            </AlertDescription>
          </Alert>

          {/* Trust Badges */}
          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              <CheckCircle className="h-3 w-3 mr-1" />
              {t('secure_payment')}
            </Badge>
            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
              <Clock className="h-3 w-3 mr-1" />
              {t('instant_confirmation')}
            </Badge>
            <Badge variant="secondary" className="bg-purple-100 text-purple-700">
              <Shield className="h-3 w-3 mr-1" />
              {t('protected_booking')}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        {onBack && (
          <Button
            variant="outline"
            onClick={onBack}
            className="flex-1"
          >
            {t('back_to_booking')}
          </Button>
        )}
        
        <Button
          onClick={handleProceedToPayment}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3"
        >
          <CreditCard className="h-4 w-4 mr-2" />
          {t('pay_reserve_ride')}
        </Button>
      </div>
    </div>
  );
};

export default EnhancedPaymentFlow; 