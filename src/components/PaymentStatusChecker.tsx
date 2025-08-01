import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Loader2, 
  RefreshCw,
  CreditCard,
  Shield
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { getPaymentBySessionId } from '@/services/paymentService';
import { getBookingByStripeSession } from '@/services/bookingService';
import { logger } from '@/lib/logger';

interface PaymentStatusCheckerProps {
  sessionId: string;
  onStatusChange?: (status: string) => void;
  onComplete?: () => void;
}

type PaymentStatus = 'pending' | 'processing' | 'paid' | 'failed' | 'expired';

export const PaymentStatusChecker: React.FC<PaymentStatusCheckerProps> = ({
  sessionId,
  onStatusChange,
  onComplete
}) => {
  const { t } = useLanguage();
  const [status, setStatus] = useState<PaymentStatus>('pending');
  const [isChecking, setIsChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkPaymentStatus = async () => {
    setIsChecking(true);
    setError(null);

    try {
      logger.info('Checking payment status', { sessionId });

      // Check payment record
      const payment = await getPaymentBySessionId(sessionId);
      const booking = await getBookingByStripeSession(sessionId);

      if (!payment && !booking) {
        setError('Payment record not found');
        return;
      }

      const paymentStatus = payment?.payment_status || booking?.payment_status || 'pending';
      setStatus(paymentStatus as PaymentStatus);
      setLastChecked(new Date());

      logger.info('Payment status updated', { sessionId, status: paymentStatus });

      if (paymentStatus === 'paid') {
        onComplete?.();
      }

      onStatusChange?.(paymentStatus);

    } catch (error) {
      logger.error('Error checking payment status:', error);
      setError('Failed to check payment status');
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    // Check status immediately
    checkPaymentStatus();

    // Set up polling every 5 seconds
    const interval = setInterval(checkPaymentStatus, 5000);

    return () => clearInterval(interval);
  }, [sessionId]);

  const getStatusIcon = () => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-6 w-6 text-green-600" />;
      case 'processing':
        return <Loader2 className="h-6 w-6 animate-spin text-blue-600" />;
      case 'failed':
      case 'expired':
        return <AlertCircle className="h-6 w-6 text-red-600" />;
      default:
        return <Clock className="h-6 w-6 text-yellow-600" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'processing':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'failed':
      case 'expired':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getStatusMessage = () => {
    switch (status) {
      case 'paid':
        return t('payment_completed');
      case 'processing':
        return t('payment_processing');
      case 'failed':
        return t('payment_failed');
      case 'expired':
        return t('payment_expired');
      default:
        return t('payment_pending');
    }
  };

  const getStatusDescription = () => {
    switch (status) {
      case 'paid':
        return t('payment_completed_desc');
      case 'processing':
        return t('payment_processing_desc');
      case 'failed':
        return t('payment_failed_desc');
      case 'expired':
        return t('payment_expired_desc');
      default:
        return t('payment_pending_desc');
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <CreditCard className="h-5 w-5 text-blue-600" />
          {t('payment_status')}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Status Display */}
        <div className="text-center space-y-3">
          {getStatusIcon()}
          
          <div className="space-y-2">
            <Badge className={`${getStatusColor()} text-sm font-medium`}>
              {getStatusMessage()}
            </Badge>
            
            <p className="text-sm text-gray-600">
              {getStatusDescription()}
            </p>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Last Checked */}
        {lastChecked && (
          <div className="text-center text-xs text-gray-500">
            {t('last_checked')}: {lastChecked.toLocaleTimeString()}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={checkPaymentStatus}
            disabled={isChecking}
            variant="outline"
            className="flex-1"
          >
            {isChecking ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            {t('check_status')}
          </Button>
        </div>

        {/* Security Notice */}
        <Alert className="bg-blue-50 border-blue-200">
          <Shield className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            {t('payment_secure_notice')}
          </AlertDescription>
        </Alert>

        {/* Progress Indicator */}
        {status === 'processing' && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-500">
              <span>{t('processing_payment')}</span>
              <span>...</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PaymentStatusChecker; 