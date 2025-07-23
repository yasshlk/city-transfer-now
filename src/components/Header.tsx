import { Car, Phone, MapPin, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import LanguageSelector from '@/components/LanguageSelector';

export default function Header() {
  return (
    <header className="bg-gradient-hero text-primary-foreground shadow-lg">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <Car className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Cyprus Transfer</h1>
              <p className="text-primary-foreground/80 text-sm">Professional Airport & City Transfers</p>
            </div>
          </div>
          
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            <div className="flex flex-col sm:flex-row gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span>+357 99 123456</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>All Cyprus</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/driver-registration">
                <Button variant="outline" size="sm" className="bg-white/10 text-primary-foreground border-white/20 hover:bg-white/20">
                  <UserCheck className="h-4 w-4 mr-2" />
                  Chauffeur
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