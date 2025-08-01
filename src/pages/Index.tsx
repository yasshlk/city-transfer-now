import Header from '@/components/Header';
import MobileHeader from '@/components/MobileHeader';
import MultilingualBookingForm from '@/components/MultilingualBookingForm';
import Features from '@/components/Features';
import Testimonials from '@/components/Testimonials';
import FAQ from '@/components/FAQ';
import Footer from '@/components/Footer';
import StickyBottomCTA from '@/components/StickyBottomCTA';
import HowItWorks from '@/components/HowItWorks';
import { useLanguage } from '@/contexts/LanguageContext';
import { useIsMobile } from '@/hooks/use-responsive';
import LanguageTest from '@/components/LanguageTest';

const Index = () => {
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  
  return (
    <div className="min-h-screen bg-background">
      {isMobile ? <MobileHeader /> : <Header />}
      
      <LanguageTest />
      
      <HowItWorks />
      
      {/* Booking Form Section */}
      <section className="py-8 md:py-16 bg-gray-50">
        <div className="container mx-auto px-4">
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
