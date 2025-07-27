import { Card, CardContent } from '@/components/ui/card';
import { Clock, Shield, Star, CreditCard } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Features() {
  const { t } = useLanguage();
  
  const features = [
    {
      icon: Clock,
      title: t('service_24_7'),
      description: 'Available round the clock for all your transfer needs'
    },
    {
      icon: Shield,
      title: 'Licensed & Insured',
      description: 'Fully licensed drivers and comprehensive insurance coverage'
    },
    {
      icon: Star,
      title: t('professional_drivers'),
      description: 'Experienced, friendly, and English-speaking drivers'
    },
    {
      icon: CreditCard,
      title: 'Flexible Payment',
      description: 'Pay by cash or bank transfer - your choice'
    }
  ];
  return (
    <section className="py-16 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-primary mb-4">{t('why_choose_us')}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            We provide reliable, comfortable, and professional transfer services across Cyprus
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="text-center hover:shadow-card transition-all duration-300 bg-gradient-card">
              <CardContent className="p-6">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        
      </div>
    </section>
  );
}