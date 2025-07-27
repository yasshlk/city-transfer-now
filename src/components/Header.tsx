import { Car, MapPin, UserCheck, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import LanguageSelector from '@/components/LanguageSelector';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Header() {
  const { t } = useLanguage();
  
  return (
    <header className="sticky top-0 z-50 bg-gradient-hero text-primary-foreground shadow-lg">
      <div className="container mx-auto px-2 py-2 sm:px-4 sm:py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="bg-white/20 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
              <Car className="h-5 w-5 sm:h-8 sm:w-8" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl md:text-2xl font-bold truncate">Cyprus Transfer</h1>
              <p className="text-primary-foreground/80 text-xs sm:text-sm hidden sm:block">Professional Airport & City Transfers</p>
            </div>
          </div>
          
          <div className="flex flex-col xs:flex-row gap-1 sm:gap-3 items-start xs:items-center sm:items-center">
            <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
              <MapPin className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
              <span className="whitespace-nowrap">All Cyprus</span>
            </div>
            <div className="flex items-center gap-1 sm:gap-3 flex-shrink-0">
              <Link to="/">
                <Button 
                  size="sm" 
                  className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white border-0 shadow-lg text-xs sm:text-sm h-7 sm:h-9 px-2 sm:px-4 font-semibold"
                >
                  <Car className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                  <span className="hidden xs:inline">{t('book_now')}</span>
                  <span className="xs:hidden">{t('book')}</span>
                </Button>
              </Link>
              <Link to="/driver-registration">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="bg-white/10 text-primary-foreground border-white/20 hover:bg-white/20 text-xs sm:text-sm h-7 sm:h-9 px-2 sm:px-3"
                >
                  <UserCheck className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 flex-shrink-0" />
                  <span className="hidden xs:inline">Chauffeur</span>
                  <span className="xs:hidden">Driver</span>
                </Button>
              </Link>
              <LanguageSelector />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}