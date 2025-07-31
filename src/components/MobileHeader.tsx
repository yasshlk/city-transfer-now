import React, { useState } from 'react';
import { Car, MapPin, UserCheck, Shield, Menu, X, Phone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import LanguageSelector from '@/components/LanguageSelector';
import { useLanguage } from '@/contexts/LanguageContext';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from '@/components/ui/sheet';

interface MobileHeaderProps {
  isLoading?: boolean;
}

export default function MobileHeader({ isLoading = false }: MobileHeaderProps) {
  const { t } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (isLoading) {
    return (
      <header className="sticky top-0 z-50 bg-gradient-hero text-primary-foreground shadow-lg">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <div>
                <Skeleton className="h-6 w-32 mb-1" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-8 w-16" />
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 bg-gradient-hero text-primary-foreground shadow-lg">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Left side - Brand and Location */}
          <div className="flex items-center gap-2 md:gap-3 min-w-0">
            <div className="bg-white/20 p-2 rounded-lg flex-shrink-0">
              <Car className="h-6 w-6 md:h-8 md:w-8" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg md:text-xl lg:text-2xl font-bold truncate">
                {t('company_name')}
              </h1>
              <p className="text-primary-foreground/80 text-xs md:text-sm hidden sm:block truncate">
                {t('company_tagline')}
              </p>
            </div>
          </div>
          
          {/* Right side - Buttons and Mobile Menu */}
          <div className="flex items-center gap-2">
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-3">
              <div className="flex items-center gap-2 text-xs md:text-sm">
                <MapPin className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                <span className="whitespace-nowrap">{t('service_area')}</span>
              </div>
              
              <Link to="/">
                <Button 
                  size="sm" 
                  className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white border-0 shadow-lg text-xs md:text-sm h-8 md:h-9 px-3 md:px-4 font-semibold"
                >
                  <Car className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2 flex-shrink-0" />
                  <span className="hidden sm:inline">{t('book_now')}</span>
                  <span className="sm:hidden">{t('book')}</span>
                </Button>
              </Link>
              
              <Link to="/driver-registration">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="bg-white/10 text-primary-foreground border-white/20 hover:bg-white/20 text-xs md:text-sm h-8 md:h-9 px-2 md:px-3"
                >
                  <UserCheck className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2 flex-shrink-0" />
                  <span className="hidden sm:inline">{t('chauffeur')}</span>
                  <span className="sm:hidden">{t('driver')}</span>
                </Button>
              </Link>
              
              <LanguageSelector />
            </div>

            {/* Mobile Menu Button */}
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="md:hidden p-2 h-8 w-8 text-primary-foreground hover:bg-white/20"
                >
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[280px] sm:w-[350px]">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <Car className="h-5 w-5" />
                    {t('company_name')}
                  </SheetTitle>
                </SheetHeader>
                
                <div className="mt-6 space-y-4">
                  {/* Service Area */}
                  <div className="flex items-center gap-2 p-3 bg-secondary/20 rounded-lg">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">{t('service_area')}</span>
                  </div>

                  {/* Navigation Links */}
                  <div className="space-y-2">
                    <Link 
                      to="/" 
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary/20 transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Car className="h-4 w-4 text-green-600" />
                      <span className="font-medium">{t('book_now')}</span>
                    </Link>
                    
                    <Link 
                      to="/driver-registration" 
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary/20 transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <UserCheck className="h-4 w-4 text-blue-600" />
                      <span className="font-medium">{t('chauffeur')}</span>
                    </Link>
                  </div>

                  {/* Contact Information */}
                  <div className="pt-4 border-t">
                    <h3 className="text-sm font-semibold mb-3 text-muted-foreground">Contact Info</h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-primary" />
                        <span>+90 533 123 4567</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-4 w-4 text-primary" />
                        <span>info@citytransfer.com</span>
                      </div>
                    </div>
                  </div>

                  {/* Language Selector */}
                  <div className="pt-4 border-t">
                    <h3 className="text-sm font-semibold mb-3 text-muted-foreground">Language</h3>
                    <LanguageSelector />
                  </div>

                  {/* Service Features */}
                  <div className="pt-4 border-t">
                    <h3 className="text-sm font-semibold mb-3 text-muted-foreground">Our Services</h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>{t('service_24_7')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span>{t('professional_drivers')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                        <span>{t('fixed_prices')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
} 