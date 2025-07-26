import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Car, ArrowDown } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function StickyBottomCTA() {
  const { t } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show CTA when user scrolls down 200px but hide when near booking form
      const bookingForm = document.querySelector('form');
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      
      if (bookingForm) {
        const formRect = bookingForm.getBoundingClientRect();
        const formTop = scrollY + formRect.top;
        
        // Show CTA when scrolled past 200px but hide when booking form is visible
        const showCTA = scrollY > 200 && (formTop - scrollY) > windowHeight * 0.3;
        setIsVisible(showCTA);
      } else {
        // Fallback if form not found
        setIsVisible(scrollY > 200);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToBooking = () => {
    // Scroll to the booking form
    const bookingForm = document.querySelector('form');
    if (bookingForm) {
      bookingForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div className="bg-gradient-to-r from-primary to-blue-600 p-3 shadow-2xl border-t border-white/20">
        <Button 
          onClick={scrollToBooking}
          variant="secondary"
          size="lg"
          className="w-full bg-white text-primary hover:bg-white/90 font-semibold shadow-lg"
        >
          <Car className="mr-2 h-5 w-5" />
          {t('book_transfer')}
          <ArrowDown className="ml-2 h-4 w-4 animate-bounce" />
        </Button>
      </div>
    </div>
  );
}