import { useNavigate } from 'react-router-dom';
import { XCircle, ArrowLeft } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

const PaymentCancel = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-8 text-center space-y-6">
          <div className="flex justify-center">
            <XCircle className="h-16 w-16 text-destructive" />
          </div>
          
          <div className="space-y-4">
            <h1 className="text-2xl font-bold text-foreground">
              {t('paymentCancelTitle')}
            </h1>
            
            <p className="text-muted-foreground">
              {t('paymentCancelMessage')}
            </p>
            
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">
                {t('noChargeNote')}
              </p>
            </div>
          </div>
          
          <Button 
            onClick={() => navigate('/')}
            className="w-full"
            variant="default"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('tryAgain')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentCancel;