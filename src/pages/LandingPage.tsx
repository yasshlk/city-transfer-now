import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Clock, 
  Smartphone, 
  DollarSign,
  Car,
  Star,
  ArrowRight,
  Globe,
  Phone,
  MessageCircle,
  Shield,
  CheckCircle,
  MapPin,
  Users,
  Zap
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const LandingPage = () => {
  const { t } = useLanguage();
  const [language, setLanguage] = useState<'tr' | 'en'>('tr');
  const [spotsLeft, setSpotsLeft] = useState(12);
  const [timeLeft, setTimeLeft] = useState({ hours: 47, minutes: 23 });

  // Language toggle
  const toggleLanguage = () => {
    setLanguage(prev => prev === 'tr' ? 'en' : 'tr');
  };

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59 };
        }
        return prev;
      });
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  // Redirect to driver registration
  const redirectToRegistration = () => {
    window.location.href = '/driver-registration';
  };

  // Content in both languages
  const content = {
    tr: {
      heroTitle: "Ayda €800'e Kadar Kazanın",
      heroSubtitle: "Kendi Programınızda Çalışın",
      heroBonus: "İlk 20 Kursa Komisyonsuz",
      heroDesc: "**Nakit ödeme** • **%5 düşük komisyon** • Her kursa sonrası hemen alın",
      ctaPrimary: "Bugün Kursa Başla",
      ctaSecondary: "2 Dakikada Kayıt - Kazanmaya Başla",
      benefitsTitle: "Neden Takzira ile Çalışmalı?",
      benefit1Title: "Kursa Beklemeden",
      benefit1Desc: "Havaalanı ve şehir kursaları her gün",
      benefit2Title: "Kendi Programın",
      benefit2Desc: "İstediğin zaman çalış, zorla yok",
      benefit3Title: "Günlük Garanti Kursa",
      benefit3Desc: "Yerine oturup kursa bekle",
      howTitle: "Nasıl Çalışır?",
      step1: "Kursa isteği geliyor",
      step1Desc: "Yakınındaki yolcu uygulama ile kursa istiyor",
      step2: "Bildirim alıyorsun",
      step2Desc: "Kabul et, GPS ile git al",
      step3: "Kursa tamamla, parayı al",
      step3Desc: "**Nakit olarak eline geçiyor** (komisyon %5)",
      testimonialsTitle: "Şoförler Ne Diyor",
      testimonial1: "Eskiden saatlerce yolcu beklerdim. Şimdi yerinden kalkmadan günde 3-4 kursa yapıyorum.",
      testimonial1Author: "Mehmet Hasan",
      testimonial1Location: "Gazimağusa",
      testimonial2: "Havaalanı kursaları sürekli geliyor. Ayda 600€ kazanıyorum, komisyon çok düşük.",
      testimonial2Author: "Ali Özkan",
      testimonial2Location: "Ercan Havaalanı",
      testimonial3: "Uygulama çok kolay. Para direkt eline geçiyor, beklemiyorsun.",
      testimonial3Author: "Hüseyin Kaya",
      testimonial3Location: "Lefkoşa",
      urgencyTitle: "Sınırlı Sayıda Şoför Alıyoruz",
      urgencyDesc: "Komisyonsuz bonus için sadece",
      urgencySpots: "yer kaldı",
      faqTitle: "Hızlı Sorular",
      faq1Q: "💰 Ne kadar kazanabilirim?",
      faq1A: "Ayda €400-800, part-time çalışarak. %95'ini alıyorsun.",
      faq2Q: "📱 Neye ihtiyacım var?",
      faq2A: "Geçerli ehliyet, sigortalı araç (2010+), telefon.",
      faq3Q: "💳 Para nasıl alıyorum?",
      faq3A: "Her kursa sonrası nakit, direkt yolcudan.",
      footerTitle: "Hemen Başlamaya Hazır mısın?",
      trustBadge1: "Yerel Hizmet",
      trustBadge2: "KKTC Kayıtlı",
      trustBadge3: "Güvenli Kayıt",
      whatsappText: "WhatsApp ile İletişim",
      phoneNumber: "+90 533 XXX XX XX",
      emailAddress: "surucu@takzira.com"
    },
    en: {
      heroTitle: "Earn Up To €800/Month",
      heroSubtitle: "Work Your Own Schedule",
      heroBonus: "First 20 Rides Commission-Free",
      heroDesc: "**Cash payments** • **5% low commission** • Get paid after each ride",
      ctaPrimary: "Start Getting Rides Today",
      ctaSecondary: "Register in 2 Minutes – Start Earning",
      benefitsTitle: "Why Work with Takzira?",
      benefit1Title: "No Waiting for Fares",
      benefit1Desc: "Airport & city rides daily",
      benefit2Title: "Your Own Schedule",
      benefit2Desc: "Work when you want, no pressure",
      benefit3Title: "Daily Guaranteed Rides",
      benefit3Desc: "Rides come to your location",
      howTitle: "How It Works?",
      step1: "Ride request comes",
      step1Desc: "Nearby passenger requests ride through app",
      step2: "You get notification",
      step2Desc: "Accept it, use GPS to pick them up",
      step3: "Complete ride, get cash",
      step3Desc: "**Cash in your hand** (5% commission only)",
      testimonialsTitle: "What Drivers Say",
      testimonial1: "I used to wait hours for passengers. Now I get 3-4 rides daily without moving from my spot.",
      testimonial1Author: "Mehmet Hasan",
      testimonial1Location: "Famagusta",
      testimonial2: "Airport rides keep coming. I earn €600/month, very low commission.",
      testimonial2Author: "Ali Özkan",
      testimonial2Location: "Ercan Airport",
      testimonial3: "App is very easy. Money goes directly to your hand, no waiting.",
      testimonial3Author: "Hüseyin Kaya",
      testimonial3Location: "Nicosia",
      urgencyTitle: "Limited Driver Spots Available",
      urgencyDesc: "Only",
      urgencySpots: "spots left for commission-free bonus",
      faqTitle: "Quick Questions",
      faq1Q: "💰 How much can I earn?",
      faq1A: "€400-800/month part-time. Keep 95% of fares.",
      faq2Q: "📱 What do I need?",
      faq2A: "Valid license, insured car (2010+), smartphone.",
      faq3Q: "💳 How do I get paid?",
      faq3A: "Cash directly from passengers after each ride.",
      footerTitle: "Ready to Start?",
      trustBadge1: "Local Service",
      trustBadge2: "Cyprus Registered",
      trustBadge3: "Secure Registration",
      whatsappText: "Contact via WhatsApp",
      phoneNumber: "+90 533 XXX XX XX",
      emailAddress: "drivers@takzira.com"
    }
  };

  const currentContent = content[language];

  return (
    <div className="min-h-screen bg-white">
      {/* Top Contact Bar */}
      <div className="bg-blue-600 text-white py-2 px-4">
        <div className="container mx-auto flex justify-between items-center text-sm">
          <div className="flex items-center gap-4">
            <a href={`tel:${currentContent.phoneNumber}`} className="flex items-center gap-1 hover:underline">
              <Phone className="h-4 w-4" />
              {currentContent.phoneNumber}
            </a>
            <a href={`https://wa.me/905333322211`} className="flex items-center gap-1 hover:underline">
              <MessageCircle className="h-4 w-4" />
              {currentContent.whatsappText}
            </a>
          </div>
          <button 
            onClick={toggleLanguage}
            className="flex items-center gap-1 hover:bg-blue-700 px-2 py-1 rounded"
          >
            <Globe className="h-4 w-4" />
            {language === 'tr' ? 'EN' : 'TR'}
          </button>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="bg-gray-50 py-3">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center gap-6 text-xs">
            <div className="flex items-center gap-1">
              <Shield className="h-4 w-4 text-green-600" />
              <span className="text-gray-700">{currentContent.trustBadge1}</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-blue-600" />
              <span className="text-gray-700">{currentContent.trustBadge2}</span>
            </div>
            <div className="flex items-center gap-1">
              <Shield className="h-4 w-4 text-purple-600" />
              <span className="text-gray-700">{currentContent.trustBadge3}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky CTA Button - Mobile */}
      <div className="fixed bottom-4 left-4 right-4 z-50 md:hidden">
        <Button 
          onClick={redirectToRegistration}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 text-lg"
        >
          <Car className="mr-2 h-5 w-5" />
          {currentContent.ctaPrimary}
        </Button>
      </div>

      {/* Hero Section */}
      <section className="pt-6 pb-12 bg-gradient-to-br from-blue-50 to-white">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl mx-auto"
          >
            {/* Urgency Counter */}
            <div className="bg-red-100 border-2 border-red-300 rounded-2xl p-4 mb-6 inline-block">
              <div className="flex items-center gap-2 text-red-800">
                <Zap className="h-5 w-5" />
                <span className="font-bold">{currentContent.urgencyDesc}</span>
                <span className="bg-red-600 text-white px-3 py-1 rounded-full font-black text-lg">
                  {spotsLeft}
                </span>
                <span className="font-bold">{currentContent.urgencySpots}</span>
              </div>
              <div className="mt-2">
                <Progress value={(20-spotsLeft)/20 * 100} className="h-2" />
              </div>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-black text-gray-900 mb-4 leading-tight">
              {currentContent.heroTitle}<br/>
              <span className="text-blue-600">{currentContent.heroSubtitle}</span>
            </h1>
            
            <div className="bg-yellow-100 border-2 border-yellow-300 rounded-2xl p-4 mb-6 inline-block">
              <p className="text-yellow-800 font-bold text-lg">🎉 {currentContent.heroBonus}</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <Clock className="h-4 w-4 text-yellow-700" />
                <span className="text-yellow-700 font-semibold">
                  {timeLeft.hours}s {timeLeft.minutes}dk kaldı
                </span>
              </div>
            </div>
            
            <p className="text-lg text-gray-700 mb-8 font-medium" 
               dangerouslySetInnerHTML={{ __html: currentContent.heroDesc.replace(/\*\*(.*?)\*\*/g, '<strong class="text-green-600">$1</strong>') }}>
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Button 
                onClick={redirectToRegistration}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-2xl text-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <Car className="mr-2 h-6 w-6" />
                {currentContent.ctaPrimary}
              </Button>
              <Button 
                onClick={redirectToRegistration}
                variant="outline"
                className="border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white font-bold py-4 px-8 rounded-2xl text-xl"
              >
                {currentContent.ctaSecondary}
                <ArrowRight className="ml-2 h-6 w-6" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-8 text-center">
              {currentContent.benefitsTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6 text-center">
                <div className="bg-green-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{currentContent.benefit1Title}</h3>
                <p className="text-gray-700 text-lg">{currentContent.benefit1Desc}</p>
              </div>

              <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 text-center">
                <div className="bg-blue-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{currentContent.benefit2Title}</h3>
                <p className="text-gray-700 text-lg">{currentContent.benefit2Desc}</p>
              </div>

              <div className="bg-purple-50 border-2 border-purple-200 rounded-2xl p-6 text-center">
                <div className="bg-purple-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{currentContent.benefit3Title}</h3>
                <p className="text-gray-700 text-lg">{currentContent.benefit3Desc}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section Middle */}
      <section className="py-8 bg-blue-600">
        <div className="container mx-auto px-4 text-center">
          <Button 
            onClick={redirectToRegistration}
            className="bg-white text-blue-600 hover:bg-gray-100 font-bold py-4 px-8 rounded-2xl text-xl shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <Users className="mr-2 h-6 w-6" />
            {currentContent.ctaSecondary}
          </Button>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4">
              {currentContent.howTitle}
            </h2>
          </div>

          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="text-center">
              <div className="bg-blue-600 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <h3 className="font-bold text-gray-900 mb-3 text-lg">{currentContent.step1}</h3>
                <p className="text-gray-600">{currentContent.step1Desc}</p>
                <div className="mt-4 text-4xl">📱</div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="bg-blue-600 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <h3 className="font-bold text-gray-900 mb-3 text-lg">{currentContent.step2}</h3>
                <p className="text-gray-600">{currentContent.step2Desc}</p>
                <div className="mt-4 text-4xl">🚗</div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="bg-green-600 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <h3 className="font-bold text-gray-900 mb-3 text-lg">{currentContent.step3}</h3>
                <p className="text-gray-600" 
                   dangerouslySetInnerHTML={{ __html: currentContent.step3Desc.replace(/\*\*(.*?)\*\*/g, '<strong class="text-green-600">$1</strong>') }}>
                </p>
                <div className="mt-4 text-4xl">💰</div>
              </div>
            </div>
          </div>

          {/* Earnings Example */}
          <div className="max-w-2xl mx-auto mt-12">
            <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6">
              <h3 className="font-bold text-gray-900 mb-4 text-center text-xl">💰 {language === 'tr' ? 'Kazanç Örneği' : 'Earnings Example'}</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-lg">
                  <span>{language === 'tr' ? 'Yolcu ödedi:' : 'Passenger paid:'}</span>
                  <span className="font-bold">€25.00</span>
                </div>
                <div className="flex justify-between text-red-600">
                  <span>{language === 'tr' ? 'Uygulama komisyonu (%5):' : 'App commission (5%):'}</span>
                  <span>-€1.25</span>
                </div>
                <div className="border-t-2 border-green-300 pt-3 flex justify-between text-green-600 font-bold text-xl">
                  <span>{language === 'tr' ? 'Sen aldın:' : 'You earned:'}</span>
                  <span>€23.75</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-8 text-center">
              {currentContent.testimonialsTitle}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Testimonial 1 */}
              <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6">
                <div className="flex justify-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-500 fill-current" />
                  ))}
                </div>
                <blockquote className="text-gray-800 mb-4 font-medium text-center">
                  "{currentContent.testimonial1}"
                </blockquote>
                <div className="flex items-center justify-center gap-3">
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">MH</span>
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-gray-900">{currentContent.testimonial1Author}</p>
                    <p className="text-gray-600 text-sm">{currentContent.testimonial1Location}</p>
                  </div>
                </div>
              </div>

              {/* Testimonial 2 */}
              <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6">
                <div className="flex justify-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-500 fill-current" />
                  ))}
                </div>
                <blockquote className="text-gray-800 mb-4 font-medium text-center">
                  "{currentContent.testimonial2}"
                </blockquote>
                <div className="flex items-center justify-center gap-3">
                  <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">AÖ</span>
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-gray-900">{currentContent.testimonial2Author}</p>
                    <p className="text-gray-600 text-sm">{currentContent.testimonial2Location}</p>
                  </div>
                </div>
              </div>

              {/* Testimonial 3 */}
              <div className="bg-purple-50 border-2 border-purple-200 rounded-2xl p-6">
                <div className="flex justify-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-500 fill-current" />
                  ))}
                </div>
                <blockquote className="text-gray-800 mb-4 font-medium text-center">
                  "{currentContent.testimonial3}"
                </blockquote>
                <div className="flex items-center justify-center gap-3">
                  <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">HK</span>
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-gray-900">{currentContent.testimonial3Author}</p>
                    <p className="text-gray-600 text-sm">{currentContent.testimonial3Location}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Urgency Section */}
      <section className="py-12 bg-red-50">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-6">
              {currentContent.urgencyTitle}
            </h2>
            
            <div className="bg-white border-2 border-red-300 rounded-2xl p-6 mb-8">
              <div className="flex items-center justify-center gap-2 text-red-800 mb-4">
                <span className="text-lg font-bold">{currentContent.urgencyDesc}</span>
                <span className="bg-red-600 text-white px-4 py-2 rounded-full font-black text-2xl">
                  {spotsLeft}
                </span>
                <span className="text-lg font-bold">{currentContent.urgencySpots}</span>
              </div>
              <Progress value={(20-spotsLeft)/20 * 100} className="h-3 mb-4" />
              <div className="flex items-center justify-center gap-2 text-red-700">
                <Clock className="h-5 w-5" />
                <span className="font-semibold">
                  {language === 'tr' ? `${timeLeft.hours} saat ${timeLeft.minutes} dakika kaldı` : `${timeLeft.hours}h ${timeLeft.minutes}m left`}
                </span>
              </div>
            </div>

            <Button 
              onClick={redirectToRegistration}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-2xl text-xl shadow-lg hover:shadow-xl transition-all duration-300 mb-4"
            >
              <Zap className="mr-2 h-6 w-6" />
              {currentContent.ctaPrimary}
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">{currentContent.faqTitle}</h2>
            
            <div className="space-y-4">
              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h3 className="font-bold text-gray-900 mb-2 text-lg">{currentContent.faq1Q}</h3>
                <p className="text-gray-600">{currentContent.faq1A}</p>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h3 className="font-bold text-gray-900 mb-2 text-lg">{currentContent.faq2Q}</h3>
                <p className="text-gray-600">{currentContent.faq2A}</p>
              </div>
              
              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h3 className="font-bold text-gray-900 mb-2 text-lg">{currentContent.faq3Q}</h3>
                <p className="text-gray-600">{currentContent.faq3A}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-2xl font-bold mb-6">{currentContent.footerTitle}</h3>
            
            <Button 
              onClick={redirectToRegistration}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-2xl text-xl mb-8 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <Car className="mr-2 h-6 w-6" />
              {currentContent.ctaPrimary}
            </Button>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <a href={`tel:${currentContent.phoneNumber}`} className="flex items-center justify-center gap-2 text-gray-300 hover:text-white">
                <Phone className="h-5 w-5" />
                {currentContent.phoneNumber}
              </a>
              <a href={`https://wa.me/905333322211`} className="flex items-center justify-center gap-2 text-gray-300 hover:text-white">
                <MessageCircle className="h-5 w-5" />
                {currentContent.whatsappText}
              </a>
              <a href={`mailto:${currentContent.emailAddress}`} className="flex items-center justify-center gap-2 text-gray-300 hover:text-white">
                <span>✉️</span>
                {currentContent.emailAddress}
              </a>
              <div className="flex items-center justify-center gap-2 text-gray-300">
                <MapPin className="h-5 w-5" />
                {language === 'tr' ? 'Kuzey Kıbrıs' : 'Northern Cyprus'}
              </div>
            </div>
            
            <div className="border-t border-gray-700 pt-6 text-gray-400 text-sm">
              <p>&copy; 2024 Takzira. {language === 'tr' ? 'Tüm hakları saklıdır.' : 'All rights reserved.'}</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;