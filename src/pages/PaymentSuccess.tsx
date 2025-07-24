import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    // Auto redirect to home after 10 seconds
    const timer = setTimeout(() => {
      navigate('/');
    }, 10000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-8 text-center space-y-6">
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
            {t('autoRedirectNote')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccess;