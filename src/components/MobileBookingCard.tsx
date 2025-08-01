import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Car, Clock, MapPin, Users, Star, Shield, Zap } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface MobileBookingCardProps {
  onBookNow: () => void;
  onLearnMore: () => void;
}

const MobileBookingCard: React.FC<MobileBookingCardProps> = ({ onBookNow, onLearnMore }) => {
  const { t } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(false);

  const features = [
    {
      icon: <Clock className="h-4 w-4" />,
      text: t('mobile.quickBooking')
    },
    {
      icon: <Shield className="h-4 w-4" />,
      text: t('mobile.securePayment')
    },
    {
      icon: <Star className="h-4 w-4" />,
      text: t('mobile.qualityService')
    }
  ];

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-green-50 border-0 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <Car className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg font-bold text-gray-900">
                {t('mobile.quickTransfer')}
              </CardTitle>
              <p className="text-sm text-gray-600">
                {t('mobile.bookInMinutes')}
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="bg-green-100 text-green-700">
            <Zap className="h-3 w-3 mr-1" />
            {t('mobile.fast')}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Features */}
        <div className="grid grid-cols-3 gap-2">
          {features.map((feature, index) => (
            <div key={index} className="flex flex-col items-center text-center p-2">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center mb-1 shadow-sm">
                {feature.icon}
              </div>
              <span className="text-xs text-gray-600">{feature.text}</span>
            </div>
          ))}
        </div>

        {/* Trust Indicators */}
        <div className="flex items-center justify-between text-xs text-gray-500 bg-white/50 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <Users className="h-3 w-3" />
            <span>1000+ {t('mobile.happyCustomers')}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3 w-3" />
            <span>50+ {t('mobile.cities')}</span>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="space-y-2">
          <Button 
            onClick={onBookNow}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
          >
            {t('mobile.bookNow')}
          </Button>
          
          <Button 
            variant="outline" 
            onClick={onLearnMore}
            className="w-full border-blue-600 text-blue-600 hover:bg-blue-50"
          >
            {t('mobile.learnMore')}
          </Button>
        </div>

        {/* Expandable Info */}
        {isExpanded && (
          <div className="pt-4 border-t border-gray-200 space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>{t('mobile.instantConfirmation')}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>{t('mobile.flexiblePayment')}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span>{t('mobile.professionalDrivers')}</span>
            </div>
          </div>
        )}

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full text-blue-600 hover:text-blue-700"
        >
          {isExpanded ? t('mobile.showLess') : t('mobile.showMore')}
        </Button>
      </CardContent>
    </Card>
  );
};

export default MobileBookingCard; 