import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { createBooking } from '@/services/bookingService';
import { updatePaymentStatus } from '@/services/paymentService';
import { BookingFormData } from '@/types/booking';

export default function TestBookingFlow() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string>('');

  const testBookingCreation = async () => {
    setIsLoading(true);
    setResult('');

    try {
      // Sample booking data
      const testFormData: BookingFormData = {
        rideType: 'city-to-city',
        pickupLocation: 'Nicosia',
        dropoffLocation: 'Kyrenia',
        date: '2025-01-27',
        time: '14:00',
        passengerCount: 2,
        paymentMethod: 'cash',
        clientName: 'Test User',
        email: 'test@example.com',
        whatsappNumber: '+90 555 123 4567',
        nationality: 'EU'
      };

      const testPricing = {
        basePrice: 20.00,
        totalPrice: 20.00,
        reservationFee: 2.00,
        cashAmount: 18.00,
        currency: 'EUR',
        exchangeRate: 1.0
      };

      // Test booking creation
      console.log('🧪 Testing booking creation...');
      const bookingResult = await createBooking(testFormData, testPricing);
      
      if (bookingResult) {
        setResult(`✅ Booking created successfully!\nID: ${bookingResult.bookingId}\nDatabase ID: ${bookingResult.id}`);
        
        // Test payment status update (simulate successful payment)
        setTimeout(async () => {
          try {
            const fakeSessionId = `cs_test_${Date.now()}`;
            const updateResult = await updatePaymentStatus(fakeSessionId, 'paid');
            
            if (updateResult) {
              setResult(prev => prev + '\n\n✅ Payment status updated to "paid"');
            } else {
              setResult(prev => prev + '\n\n❌ Failed to update payment status');
            }
          } catch (error) {
            setResult(prev => prev + `\n\n❌ Error updating payment: ${error}`);
          }
        }, 2000);
        
      } else {
        setResult('❌ Failed to create booking');
      }
    } catch (error) {
      setResult(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>🧪 Test Booking System</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertDescription>
            This will test the booking creation and payment status update without going through Stripe.
          </AlertDescription>
        </Alert>
        
        <Button 
          onClick={testBookingCreation}
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? 'Testing...' : 'Test Booking Creation'}
        </Button>
        
        {result && (
          <div className="bg-gray-100 p-3 rounded text-sm whitespace-pre-line">
            {result}
          </div>
        )}
      </CardContent>
    </Card>
  );
} 