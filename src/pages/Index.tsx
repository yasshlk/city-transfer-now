import Header from '@/components/Header';
import MobileHeader from '@/components/MobileHeader';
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
import { Button } from '@/components/ui/button';
import { Clock, UserCheck } from 'lucide-react';
import { useEffect } from 'react';

const Index = () => {
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  
  // Booking system is temporarily disabled
  const isBookingDisabled = true;
  
  // Prevent bypassing the overlay
  useEffect(() => {
    if (isBookingDisabled) {
      // Disable scrolling
      document.body.style.overflow = 'hidden';
      
      // Prevent right-click context menu
      const handleContextMenu = (e: MouseEvent) => e.preventDefault();
      document.addEventListener('contextmenu', handleContextMenu);
      
      // Prevent keyboard shortcuts
      const handleKeyDown = (e: KeyboardEvent) => {
        // Prevent F12, Ctrl+Shift+I, Ctrl+U, Ctrl+Shift+C
        if (
          e.key === 'F12' ||
          (e.ctrlKey && e.shiftKey && e.key === 'I') ||
          (e.ctrlKey && e.key === 'u') ||
          (e.ctrlKey && e.shiftKey && e.key === 'C')
        ) {
          e.preventDefault();
        }
      };
      document.addEventListener('keydown', handleKeyDown);
      
      // Prevent text selection
      const handleSelectStart = (e: Event) => e.preventDefault();
      document.addEventListener('selectstart', handleSelectStart);
      
      // Continuously check and restore overlay if removed
      const checkOverlay = () => {
        const overlay = document.querySelector('[data-overlay="booking-disabled"]');
        if (!overlay) {
          // Overlay was removed, force page reload
          window.location.reload();
        }
      };
      
      // Check every 100ms
      const intervalId = setInterval(checkOverlay, 100);
      
      // Also check on DOM mutations
      const observer = new MutationObserver(() => {
        checkOverlay();
      });
      
      observer.observe(document.body, {
        childList: true,
        subtree: true
      });
      
      // Cleanup function
      return () => {
        document.body.style.overflow = '';
        document.removeEventListener('contextmenu', handleContextMenu);
        document.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('selectstart', handleSelectStart);
        clearInterval(intervalId);
        observer.disconnect();
      };
    }
  }, [isBookingDisabled]);
  
  return (
    <>
      <SEOHead />
      <div className="min-h-screen bg-background relative">
        {isMobile ? <MobileHeader /> : <Header />}
        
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
        
        {/* Page-level Disabled Overlay */}
        {isBookingDisabled && (
          <div 
            className="fixed inset-0 bg-white/95 backdrop-blur-sm z-[9999] flex flex-col items-center justify-center p-4 sm:p-8"
            style={{ 
              userSelect: 'none',
              WebkitUserSelect: 'none',
              MozUserSelect: 'none',
              msUserSelect: 'none'
            }}
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
            data-overlay="booking-disabled"
          >
            <div className="text-center w-full max-w-4xl mx-auto px-4">
              {/* Order Ride SVG */}
              <div className="mb-6 sm:mb-8">
                <img 
                  src="/order-ride.svg" 
                  alt="Order ride illustration" 
                  className="w-48 h-48 sm:w-64 sm:h-64 md:w-80 md:h-80 mx-auto"
                />
              </div>
              
              {/* Main Title */}
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 sm:mb-4 leading-tight">
                {t('bookingComingSoon')}
              </h1>
              
              {/* Description */}
              <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-600 mb-6 sm:mb-8 max-w-lg mx-auto leading-relaxed">
                {t('bookingComingSoonDesc')}
              </p>
              
              {/* Call to Action */}
              <div className="space-y-4 sm:space-y-6">
                <Button 
                  onClick={() => window.location.href = '/driver-registration'}
                  className="w-full max-w-xs sm:max-w-md bg-primary hover:bg-primary/90 text-white font-semibold py-3 sm:py-4 px-6 sm:px-8 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 text-sm sm:text-base md:text-lg"
                >
                  <UserCheck className="mr-2 sm:mr-3 h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />
                  {t('becomeDriver')}
                </Button>
                
                <p className="text-xs sm:text-sm md:text-base text-gray-500 max-w-sm sm:max-w-md mx-auto">
                  {t('driverRegistrationOpen')}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Index;
