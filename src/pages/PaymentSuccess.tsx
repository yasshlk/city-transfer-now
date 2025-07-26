import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { getBookingByStripeSession, BookingRecord } from '@/services/bookingService';
import { updatePaymentStatus } from '@/services/paymentService';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [isUpdatingBooking, setIsUpdatingBooking] = useState(true);
  const [bookingInfo, setBookingInfo] = useState<BookingRecord | null>(null);
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    // Update booking payment status when payment is successful
    const updateBookingStatus = async () => {
      if (!sessionId) {
        console.error('No session ID found');
        setIsUpdatingBooking(false);
        return;
      }

      try {
        console.log('🔄 Updating booking payment status...');
        
        // Get booking details first
        const booking = await getBookingByStripeSession(sessionId);
        if (booking) {
          setBookingInfo(booking);
          console.log('📋 Booking found:', booking.booking_id);
        }

        // Update payment status to 'paid'
        const updateSuccess = await updatePaymentStatus(sessionId, 'paid');
        
        if (updateSuccess) {
          console.log('✅ Booking payment status updated successfully');
        } else {
          console.warn('⚠️ Could not update booking payment status');
        }
      } catch (error) {
        console.error('❌ Error updating booking status:', error);
      } finally {
        setIsUpdatingBooking(false);
      }
    };

    updateBookingStatus();

    // Auto redirect to home after 15 seconds
    const timer = setTimeout(() => {
      navigate('/');
    }, 15000);

    return () => clearTimeout(timer);
  }, [navigate, sessionId]);

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-8 text-center space-y-6">
          {isUpdatingBooking ? (
            // Loading state while updating booking
            <>
              <div className="flex justify-center">
                <Loader2 className="h-16 w-16 text-blue-500 animate-spin" />
              </div>
              <div className="space-y-2">
                <h1 className="text-xl font-bold text-foreground">
                  Processing your booking...
                </h1>
                <p className="text-sm text-muted-foreground">
                  Please wait while we confirm your payment
                </p>
              </div>
            </>
          ) : (
            // Success state
            <>
              <div className="flex justify-center">
                <CheckCircle className="h-16 w-16 text-green-500" />
              </div>
              
              <div className="space-y-4">
                <h1 className="text-2xl font-bold text-foreground">
                  {t('paymentSuccessTitle')}
                </h1>
                
                <p className="text-muted-foreground">
                  {t('paymentSuccessMessage')}
                </p>

                {bookingInfo && (
                  <div className="bg-blue-50 p-4 rounded-lg text-left">
                    <h3 className="font-semibold text-sm mb-2">Booking Details:</h3>
                    <p className="text-xs"><strong>ID:</strong> {bookingInfo.booking_id}</p>
                                         <p className="text-xs"><strong>Route:</strong> Location {bookingInfo.from_location_id} → Location {bookingInfo.to_location_id}</p>
                    <p className="text-xs"><strong>Date:</strong> {bookingInfo.trip_date} at {bookingInfo.trip_time}</p>
                    <p className="text-xs"><strong>Passengers:</strong> {bookingInfo.passenger_count}</p>
                    <p className="text-xs"><strong>Status:</strong> <span className="text-green-600 font-medium">Confirmed & Paid</span></p>
                  </div>
                )}
                
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    {t('driverContactNote')}
                  </p>
                </div>
                
                {sessionId && (
                  <p className="text-xs text-muted-foreground">
                    Reference: {sessionId.slice(-8)}
                  </p>
                )}
              </div>
              
              <Button 
                onClick={() => navigate('/')}
                className="w-full"
                variant="default"
              >
                {t('backToHome')}
              </Button>
              
              <p className="text-xs text-muted-foreground">
                Redirecting automatically in 15 seconds...
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccess;