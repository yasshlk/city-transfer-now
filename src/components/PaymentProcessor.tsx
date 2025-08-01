import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CreditCard, Shield, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/lib/supabase';
import { redirectToSecureCheckout } from '@/lib/secureStripe';
import { updatePaymentWithStripeSession } from '@/services/paymentService';
import { toast } from '@/hooks/use-toast';
import { logger } from '@/lib/logger';

interface PaymentProcessorProps {
  bookingId: number;
  reservationFee: number;
  currency: string;
  bookingDetails: {
    pickupLocation: string;
    dropoffLocation: string;
    clientName: string;
    whatsappNumber: string;
    rideType: string;
    passengerCount: number;
    date: string;
    time: string;
  };
  onPaymentSuccess?: () => void;
  onPaymentError?: (error: string) => void;
}

export const PaymentProcessor: React.FC<PaymentProcessorProps> = ({
  bookingId,
  reservationFee,
  currency,
  bookingDetails,
  onPaymentSuccess,
  onPaymentError
}) => {
  const { t } = useLanguage();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'idle' | 'creating_session' | 'redirecting' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const handlePayment = async () => {
    setIsProcessing(true);
    setPaymentStep('creating_session');
    setError(null);

    try {
      logger.info('Starting payment process', { bookingId, reservationFee });

      // Step 1: Create Stripe checkout session
      const { data, error: sessionError } = await supabase.functions.invoke('create-checkout', {
        body: {
          amount: reservationFee,
          bookingDetails: {
            bookingId: bookingId.toString(),
            ...bookingDetails
          }
        }
      });

      if (sessionError) {
        logger.error('Stripe session creation failed:', sessionError);
        throw new Error(`Payment setup failed: ${sessionError.message}`);
      }

      if (!data?.sessionId) {
        throw new Error('Invalid response from payment service');
      }

      logger.info('Stripe session created successfully', { sessionId: data.sessionId });

      // Step 2: Update payment record with session ID
      const updateSuccess = await updatePaymentWithStripeSession(data.sessionId, bookingId);
      if (!updateSuccess) {
        logger.warn('Could not link Stripe session to payment record');
      }

      // Step 3: Redirect to Stripe checkout
      setPaymentStep('redirecting');
      logger.info('Redirecting to Stripe checkout');
      
      const { error: redirectError } = await redirectToSecureCheckout(data.sessionId);
      
      if (redirectError) {
        throw new Error(redirectError.message);
      }

      // Success - user will be redirected to Stripe
      onPaymentSuccess?.();

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Payment processing failed';
      logger.error('Payment processing error:', error);
      
      setError(errorMessage);
      setPaymentStep('error');
      onPaymentError?.(errorMessage);
      
      toast({
        title: t('payment_error'),
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getStepContent = () => {
    switch (paymentStep) {
      case 'creating_session':
        return (
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>{t('creating_payment_session')}</span>
          </div>
        );
      case 'redirecting':
        return (
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>{t('redirecting_to_payment')}</span>
          </div>
        );
      case 'error':
        return (
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <span>{t('payment_failed')}</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-3">
            <CreditCard className="h-5 w-5" />
            <span>{t('pay_reserve_ride')}</span>
          </div>
        );
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Shield className="h-5 w-5 text-green-600" />
          {t('secure_payment')}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Payment Summary */}
        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">{t('reservation_fee')}</span>
            <span className="font-semibold">{reservationFee} {currency}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">{t('pay_cash_driver')}</span>
            <span className="font-semibold text-green-600">
              {((reservationFee * 9) / 0.1).toFixed(2)} {currency}
            </span>
          </div>
          <div className="border-t pt-2">
            <div className="flex justify-between items-center">
              <span className="font-semibold">{t('total_price')}</span>
              <span className="font-bold text-lg">
                {((reservationFee * 10) / 0.1).toFixed(2)} {currency}
              </span>
            </div>
          </div>
        </div>

        {/* Security Info */}
        <Alert className="bg-blue-50 border-blue-200">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            {t('payment_note')}
          </AlertDescription>
        </Alert>

        {/* Error Display */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Payment Button */}
        <Button
          onClick={handlePayment}
          disabled={isProcessing}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3"
        >
          {getStepContent()}
        </Button>

        {/* Trust Indicators */}
        <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <Shield className="h-3 w-3" />
            <span>{t('secure_payment')}</span>
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle className="h-3 w-3" />
            <span>{t('instant_confirmation')}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PaymentProcessor; 