import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLanguage } from '@/contexts/LanguageContext';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article';
}

const SEOHead: React.FC<SEOHeadProps> = ({
  title = 'City Transfer - Professional Airport & City Transfers',
  description = 'Book reliable airport pickup, drop-off, and city-to-city transfers with professional drivers. Fast, secure, and comfortable rides.',
  keywords = 'airport transfer, city transfer, taxi service, airport pickup, airport dropoff, professional driver',
  image = '/placeholder.svg',
  url = window.location.href,
  type = 'website'
}) => {
  const { language } = useLanguage();

  const getLanguageSpecificContent = () => {
    const content = {
      en: {
        title: 'City Transfer - Professional Airport & City Transfers',
        description: 'Book reliable airport pickup, drop-off, and city-to-city transfers with professional drivers. Fast, secure, and comfortable rides.',
        keywords: 'airport transfer, city transfer, taxi service, airport pickup, airport dropoff, professional driver'
      },
      tr: {
        title: 'Şehir Transferi - Profesyonel Havalimanı ve Şehir Transferleri',
        description: 'Profesyonel sürücülerle güvenilir havalimanı karşılama, bırakma ve şehirler arası transfer rezervasyonu yapın.',
        keywords: 'havalimanı transferi, şehir transferi, taksi hizmeti, havalimanı karşılama'
      },
      ar: {
        title: 'نقل المدينة - نقل المطار والمدينة الاحترافي',
        description: 'احجز نقل المطار الموثوق، النقل من وإلى المطار، ونقل المدينة مع السائقين المحترفين.',
        keywords: 'نقل المطار, نقل المدينة, خدمة التاكسي, استقبال المطار'
      },
      he: {
        title: 'העברת עיר - העברות מקצועיות משדה התעופה ועיר',
        description: 'הזמן העברות אמינות משדה התעופה, נסיעות לשדה התעופה והעברות בין ערים עם נהגים מקצועיים.',
        keywords: 'העברת שדה תעופה, העברת עיר, שירות מונית, איסוף משדה התעופה'
      }
    };

    return content[language as keyof typeof content] || content.en;
  };

  const langContent = getLanguageSpecificContent();

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{title || langContent.title}</title>
      <meta name="description" content={description || langContent.description} />
      <meta name="keywords" content={keywords || langContent.keywords} />
      <meta name="author" content="City Transfer" />
      <meta name="robots" content="index, follow" />
      
      {/* Language and Locale */}
      <html lang={language} />
      <meta property="og:locale" content={language} />
      
      {/* Open Graph */}
      <meta property="og:title" content={title || langContent.title} />
      <meta property="og:description" content={description || langContent.description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content="City Transfer" />
      
      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title || langContent.title} />
      <meta name="twitter:description" content={description || langContent.description} />
      <meta name="twitter:image" content={image} />
      
      {/* Mobile Optimization */}
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="theme-color" content="#2563eb" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="apple-mobile-web-app-title" content="City Transfer" />
      
      {/* PWA Manifest */}
      <link rel="manifest" href="/manifest.json" />
      
      {/* Favicon */}
      <link rel="icon" type="image/x-icon" href="/favicon.ico" />
      <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      
      {/* Preconnect to external domains */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      
      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          "name": "City Transfer",
          "description": langContent.description,
          "url": url,
          "telephone": "+1234567890",
          "address": {
            "@type": "PostalAddress",
            "addressCountry": "TR"
          },
          "geo": {
            "@type": "GeoCoordinates",
            "latitude": "41.0082",
            "longitude": "28.9784"
          },
          "openingHours": "Mo-Su 00:00-23:59",
          "priceRange": "$$",
          "serviceType": "Airport Transfer Service",
          "areaServed": "Turkey",
          "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "Transfer Services",
            "itemListElement": [
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "Airport Pickup",
                  "description": "Professional airport pickup service"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "Airport Drop-off",
                  "description": "Reliable airport drop-off service"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "City to City Transfer",
                  "description": "Inter-city transfer service"
                }
              }
            ]
          }
        })}
      </script>
    </Helmet>
  );
};

export default SEOHead; 