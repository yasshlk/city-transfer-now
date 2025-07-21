import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Car } from 'lucide-react';

export default function StickyBottomCTA() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show CTA when user scrolls down 200px
      setIsVisible(window.scrollY > 200);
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
      <div className="bg-gradient-to-r from-primary to-primary-glow p-4 shadow-lg">
        <Button 
          onClick={scrollToBooking}
          variant="secondary"
          size="lg"
          className="w-full bg-white text-primary hover:bg-white/90 font-semibold"
        >
          <Car className="mr-2 h-5 w-5" />
          🛺 Book Now • From €45
        </Button>
      </div>
    </div>
  );
}