import Header from '@/components/Header';
import MobileHeader from '@/components/MobileHeader';
import Hero from '@/components/Hero';
import MultilingualBookingForm from '@/components/MultilingualBookingForm';
import Features from '@/components/Features';
import Testimonials from '@/components/Testimonials';
import FAQ from '@/components/FAQ';
import Footer from '@/components/Footer';
import StickyBottomCTA from '@/components/StickyBottomCTA';
import HowItWorks from '@/components/HowItWorks';
import SEOHead from '@/components/SEOHead';
import { useLanguage } from '@/contexts/LanguageContext';
import { useIsMobile } from '@/hooks/use-responsive';

const Index = () => {
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  
  return (
    <>
      <SEOHead />
      <div className="min-h-screen bg-background">
        {isMobile ? <MobileHeader /> : <Header />}
        
        <Hero />
        
        {/* Booking Form Section */}
        <section id="booking-form" className="py-8 md:py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <MultilingualBookingForm />
          </div>
        </section>
        
        <div id="how-it-works">
          <HowItWorks />
        </div>
        
        <Features />
        <Testimonials />
        <FAQ />
        <Footer />
        <StickyBottomCTA />
      </div>
    </>
  );
};

export default Index;
