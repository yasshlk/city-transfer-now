import Header from '@/components/Header';
import MultilingualBookingForm from '@/components/MultilingualBookingForm';
import Features from '@/components/Features';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';

const Index = () => {
  const { t } = useLanguage();
  
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-primary mb-4">
            {t('book_transfer')}
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            {t('professional_transfers')}
          </p>
        </div>
        
        {/* Booking Form */}
        <div className="container mx-auto px-4">
          <MultilingualBookingForm />
        </div>
      </section>

      <Features />
      <Footer />
    </div>
  );
};

export default Index;
