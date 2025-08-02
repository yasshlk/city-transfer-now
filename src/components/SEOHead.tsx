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
  structuredData?: object;
}

const SEOHead: React.FC<SEOHeadProps> = ({
  title = 'Cyprus Transfer - Professional Airport & City Transfers',
  description = 'Book reliable airport pickup, drop-off, and city-to-city transfers with professional drivers. Fast, secure, and comfortable rides in Cyprus.',
  keywords = 'cyprus transfer, airport transfer, city transfer, taxi service, airport pickup, airport dropoff, professional driver, north cyprus, ercan airport, larnaca airport, transfer service',
  image = '/favicon-256x256.png',
  url = typeof window !== 'undefined' ? window.location.href : 'https://city-transfer-now.vercel.app',
  type = 'website',
  structuredData
}) => {
  const { language } = useLanguage();

  // Language-specific content
  const getLanguageContent = () => {
    switch (language) {
      case 'tr':
        return {
          title: 'Kıbrıs Transfer - Profesyonel Havalimanı ve Şehir Transferleri',
          description: 'Profesyonel sürücülerle güvenilir havalimanı alış, bırakış ve şehirler arası transfer rezervasyonu yapın. Hızlı, güvenli ve konforlu yolculuklar.',
          keywords: 'kıbrıs transfer, havalimanı transferi, şehir transferi, taksi hizmeti, havalimanı alış, havalimanı bırakış, profesyonel sürücü, kuzey kıbrıs, ercan havalimanı, larnaka havalimanı'
        };
      default:
        return {
          title,
          description,
          keywords
        };
    }
  };

  const content = getLanguageContent();

  // Default structured data for transfer service
  const defaultStructuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Cyprus Transfer",
    "alternateName": "Kıbrıs Transfer",
    "description": content.description,
    "url": "https://city-transfer-now.vercel.app",
    "logo": "https://city-transfer-now.vercel.app/favicon-256x256.png",
    "image": "https://city-transfer-now.vercel.app/favicon-256x256.png",
    "telephone": "+90-392-123-4567",
    "email": "info@cyprustransfer.com",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "TR",
      "addressRegion": "Northern Cyprus",
      "addressLocality": "Nicosia"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "35.1856",
      "longitude": "33.3823"
    },
    "openingHours": "Mo-Su 00:00-23:59",
    "priceRange": "€€",
    "currenciesAccepted": "EUR, TRY, USD",
    "paymentAccepted": "Cash, Credit Card, Online Payment",
    "serviceType": [
      "Airport Transfer",
      "City Transfer",
      "Airport Pickup",
      "Airport Drop-off"
    ],
    "areaServed": [
      "Northern Cyprus",
      "Ercan Airport",
      "Larnaca Airport",
      "Nicosia",
      "Kyrenia",
      "Famagusta"
    ],
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Transfer Services",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Airport Pickup",
            "description": "Professional airport pickup service from Ercan or Larnaca airports"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Airport Drop-off",
            "description": "Reliable airport drop-off service to Ercan or Larnaca airports"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "City to City Transfer",
            "description": "Comfortable city-to-city transfer service in Cyprus"
          }
        }
      ]
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "150",
      "bestRating": "5",
      "worstRating": "1"
    }
  };

  const finalStructuredData = structuredData || defaultStructuredData;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{content.title}</title>
      <meta name="description" content={content.description} />
      <meta name="keywords" content={content.keywords} />
      <meta name="author" content="Cyprus Transfer" />
      <meta name="robots" content="index, follow" />
      <meta name="language" content={language} />
      <meta name="revisit-after" content="7 days" />
      <meta name="distribution" content="global" />
      <meta name="rating" content="general" />
      
      {/* Canonical URL */}
      <link rel="canonical" href={url} />
      
      {/* Favicon */}
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      <link rel="icon" type="image/x-icon" href="/favicon.ico" />
      <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
      <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
      <link rel="icon" type="image/png" sizes="64x64" href="/favicon-64x64.png" />
      <link rel="icon" type="image/png" sizes="128x128" href="/favicon-128x128.png" />
      <link rel="icon" type="image/png" sizes="256x256" href="/favicon-256x256.png" />
      <link rel="apple-touch-icon" href="/favicon-256x256.png" />
      
      {/* PWA Manifest */}
      <link rel="manifest" href="/site.webmanifest" />
      
      {/* Theme Colors */}
      <meta name="theme-color" content="#1e40af" />
      <meta name="msapplication-TileColor" content="#1e40af" />
      <meta name="msapplication-TileImage" content="/favicon-144x144.png" />
      
      {/* Open Graph */}
      <meta property="og:title" content={content.title} />
      <meta property="og:description" content={content.description} />
      <meta property="og:type" content={type} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content="Cyprus Transfer" />
      <meta property="og:locale" content={language === 'tr' ? 'tr_TR' : 'en_US'} />
      <meta property="og:image:width" content="256" />
      <meta property="og:image:height" content="256" />
      
      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={content.title} />
      <meta name="twitter:description" content={content.description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:site" content="@cyprustransfer" />
      <meta name="twitter:creator" content="@cyprustransfer" />
      
      {/* Mobile Optimization */}
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
      <meta name="format-detection" content="telephone=no" />
      <meta name="mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="apple-mobile-web-app-title" content="Cyprus Transfer" />
      
      {/* Performance Optimization */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="dns-prefetch" href="//fonts.googleapis.com" />
      <link rel="dns-prefetch" href="//fonts.gstatic.com" />
      
      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(finalStructuredData)}
      </script>
      
      {/* Additional SEO Meta Tags */}
      <meta name="application-name" content="Cyprus Transfer" />
      <meta name="msapplication-config" content="/browserconfig.xml" />
      <meta name="apple-touch-fullscreen" content="yes" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      
      {/* Security Headers */}
      <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
      <meta httpEquiv="Content-Type" content="text/html; charset=utf-8" />
    </Helmet>
  );
};

export default SEOHead; 