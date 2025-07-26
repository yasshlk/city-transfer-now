import Header from '@/components/Header';
import MultilingualBookingForm from '@/components/MultilingualBookingForm';
import Features from '@/components/Features';
import Testimonials from '@/components/Testimonials';
import FAQ from '@/components/FAQ';
import Footer from '@/components/Footer';
import StickyBottomCTA from '@/components/StickyBottomCTA';
import DatabaseStatus from '@/components/DatabaseStatus';
import HowItWorks from '@/components/HowItWorks';
import { useLanguage } from '@/contexts/LanguageContext';

const Index = () => {
  const { t } = useLanguage();
  
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <HowItWorks />
      
      {/* Booking Form Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <DatabaseStatus />
          <MultilingualBookingForm />
        </div>
      </section>
      <Features />
      <Testimonials />
      <FAQ />
      <Footer />
      <StickyBottomCTA />
    </div>
  );
};

export default Index;
