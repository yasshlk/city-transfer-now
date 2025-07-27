import { Car, MapPin } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-white/20 p-2 rounded-lg">
                <Car className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold">{t('company_name')}</span>
            </div>
            <p className="text-primary-foreground/80 mb-4">
              {t('company_tagline')}
            </p>
          </div>

          {/* Location Info */}
          <div>
            <h3 className="font-semibold mb-4">{t('service_area')}</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4" />
                <span>{t('serving_all_cyprus')}</span>
              </div>
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-semibold mb-4">{t('our_services')}</h3>
            <ul className="space-y-2 text-primary-foreground/80">
              <li>{t('airport_pickups')}</li>
              <li>{t('airport_dropoffs')}</li>
              <li>{t('city_to_city_transfers')}</li>
              <li>{t('service_24_7')}</li>
              <li>{t('professional_drivers')}</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/20 mt-8 pt-8 text-center text-primary-foreground/60">
          <p>{t('copyright')}</p>
        </div>
      </div>
    </footer>
  );
}