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
      heroTitle: "Ayda €400–800 Kazan",
      heroSubtitle: "Kendi Programınla Çalış",
      heroBonus: "İlk 20 Yolculuk Komisyonsuz",
      heroDesc: "**Nakit ödeme** • **%5 düşük komisyon** • Her yolculuk sonrası hemen al",
      ctaPrimary: "Bugün Yolculuk Almaya Başla",
      ctaSecondary: "2 Dakikada Kayıt – Hemen Kazan",
      benefitsTitle: "Neden Takzira ile Çalışmalısın?",
      benefit1Title: "Boş Bekleme Yok",
      benefit1Desc: "Havalimanı ve şehir içi yolculuklar her gün",
      benefit2Title: "Kendi Programın",
      benefit2Desc: "İstediğin zaman çalış, zorunlu saat yok",
      benefit3Title: "Günlük Yolculuk Garantisi",
      benefit3Desc: "Yolcu bekleme derdi yok",
      howTitle: "Nasıl Çalışır?",
      step1: "Yolcu yolculuk ister",
      step1Desc: "Yakındaki yolcu uygulama ile istek gönderir",
      step2: "Bildirim alırsın",
      step2Desc: "Kabul et, GPS ile al",
      step3: "Tamamla & paranı al",
      step3Desc: "**Nakit al, %95 sende**",
      testimonialsTitle: "Sürücüler Ne Diyor",
      testimonial1: "Eskiden saatlerce yolcu beklerdim. Şimdi yerinden kalkmadan günde 3-4 yolculuk yapıyorum.",
      testimonial1Author: "Mehmet Hasan",
      testimonial1Location: "Gazimağusa",
      testimonial2: "Havalimanı yolculukları sürekli geliyor. Ayda 600€ kazanıyorum, komisyon çok düşük.",
      testimonial2Author: "Ali Özkan",
      testimonial2Location: "Ercan Havalimanı",
      testimonial3: "Uygulama çok kolay. Para direkt eline geçiyor, beklemiyorsun.",
      testimonial3Author: "Hüseyin Kaya",
      testimonial3Location: "Lefkoşa",
      urgencyTitle: "Sınırlı Sayıda Sürücü Alıyoruz",
      urgencyDesc: "Komisyonsuz bonus için yalnızca",
      urgencySpots: "yer kaldı",
      faqTitle: "Hızlı Sorular",
      faq1Q: "💰 Ne kadar kazanabilirim?",
      faq1A: "Ayda €400–800 (part-time). Ücretin %95'i sende + bahşişler.",
      faq2Q: "📱 Neye ihtiyacım var?",
      faq2A: "Geçerli ehliyet, sigortalı araç (2010+), akıllı telefon.",
      faq3Q: "💳 Parayı nasıl alıyorum?",
      faq3A: "Her yolculuktan sonra nakit, doğrudan yolcudan.",
      footerTitle: "Hemen Başlamaya Hazır mısın?",
      trustBadge1: "Yerel Hizmet",
      trustBadge2: "KKTC Kayıt",
      trustBadge3: "Güvenli Kayıt",
      contactText: "WhatsApp ile İletişim",
      phoneNumber: "+90 533 XXX XX XX",
      emailAddress: "support@takzira.com",
      whatsappNumber: "+905333322211",
      stickyCtaMobile: "2 Dakikada Kayıt – Hemen Başla"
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
      contactText: "Contact via WhatsApp",
      phoneNumber: "+90 533 XXX XX XX",
      emailAddress: "support@takzira.com",
      whatsappNumber: "+905333322211",
      stickyCtaMobile: "Register in 2 Minutes – Start Earning"
    }
  };

  const currentContent = content[language];

  return (
    <div className="min-h-screen bg-white">
      {/* Top Contact Bar */}
      <div className="bg-blue-600 text-white py-2 px-4">
        <div className="container mx-auto flex justify-between items-center text-sm">
          <div className="flex items-center gap-4">
            <a href={`https://wa.me/${currentContent.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline">
              <MessageCircle className="h-4 w-4" />
              WhatsApp: {currentContent.phoneNumber}
            </a>
            <a href={`mailto:${currentContent.emailAddress}`} className="flex items-center gap-1 hover:underline">
              <span>✉️</span>
              {currentContent.emailAddress}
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
          {language === 'tr' ? currentContent.stickyCtaMobile : currentContent.ctaPrimary}
        </Button>
      </div>

      {/* Hero Section */}
      <section className="pt-6 pb-12 bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="container mx-auto px-4 text-center relative">
          {/* Background decoration */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-20 left-10 w-20 h-20 bg-blue-200 rounded-full opacity-20 animate-pulse"></div>
            <div className="absolute top-40 right-16 w-16 h-16 bg-green-200 rounded-full opacity-20 animate-pulse" style={{animationDelay: '1s'}}></div>
            <div className="absolute bottom-20 left-20 w-12 h-12 bg-yellow-200 rounded-full opacity-20 animate-pulse" style={{animationDelay: '2s'}}></div>
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl mx-auto relative z-10"
          >
            {/* Urgency Counter - Enhanced */}
            <div className="bg-gradient-to-r from-red-100 to-orange-100 border-2 border-red-300 rounded-2xl p-4 mb-6 inline-block shadow-lg animate-pulse">
              <div className="flex items-center gap-2 text-red-800">
                <Zap className="h-5 w-5 animate-bounce" />
                <span className="font-bold">{currentContent.urgencyDesc}</span>
                <span className="bg-gradient-to-r from-red-600 to-red-700 text-white px-3 py-1 rounded-full font-black text-lg shadow-md">
                  {spotsLeft}
                </span>
                <span className="font-bold">{currentContent.urgencySpots}</span>
              </div>
              <div className="mt-2">
                <Progress value={(20-spotsLeft)/20 * 100} className="h-3 bg-red-200" />
              </div>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-black text-gray-900 mb-4 leading-tight">
              {currentContent.heroTitle}<br/>
              <span className="text-blue-600">{currentContent.heroSubtitle}</span>
            </h1>
            
            <div className="bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-400 rounded-2xl p-5 mb-6 inline-block shadow-xl transform hover:scale-105 transition-transform duration-300">
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="text-3xl animate-bounce">🎉</span>
                <p className="text-yellow-800 font-black text-xl">{currentContent.heroBonus}</p>
                <span className="text-3xl animate-bounce" style={{animationDelay: '0.5s'}}>🎉</span>
              </div>
              <div className="flex items-center justify-center gap-2 bg-yellow-200 rounded-lg px-3 py-1">
                <Clock className="h-4 w-4 text-yellow-700 animate-pulse" />
                <span className="text-yellow-800 font-bold text-sm">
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
                className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-4 px-8 rounded-2xl text-xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 animate-pulse"
              >
                <Car className="mr-2 h-6 w-6 animate-bounce" />
                {currentContent.ctaPrimary}
              </Button>
              <Button 
                onClick={redirectToRegistration}
                variant="outline"
                className="border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white font-bold py-4 px-8 rounded-2xl text-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                {currentContent.ctaSecondary}
                <ArrowRight className="ml-2 h-6 w-6 group-hover:translate-x-1 transition-transform" />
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
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0 }}
                viewport={{ once: true }}
                className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 rounded-2xl p-6 text-center hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="bg-gradient-to-r from-green-600 to-green-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Zap className="h-8 w-8 text-white animate-pulse" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{currentContent.benefit1Title}</h3>
                <p className="text-gray-700 text-lg">{currentContent.benefit1Desc}</p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
                className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-2xl p-6 text-center hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Clock className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{currentContent.benefit2Title}</h3>
                <p className="text-gray-700 text-lg">{currentContent.benefit2Desc}</p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                viewport={{ once: true }}
                className="bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-200 rounded-2xl p-6 text-center hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="bg-gradient-to-r from-purple-600 to-purple-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <MapPin className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{currentContent.benefit3Title}</h3>
                <p className="text-gray-700 text-lg">{currentContent.benefit3Desc}</p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section Middle */}
      <section className="py-12 bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-600 opacity-90"></div>
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-4 left-10 w-8 h-8 bg-white rounded-full opacity-10 animate-ping"></div>
          <div className="absolute bottom-6 right-16 w-6 h-6 bg-white rounded-full opacity-10 animate-ping" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-1/2 left-1/4 w-4 h-4 bg-white rounded-full opacity-10 animate-ping" style={{animationDelay: '2s'}}></div>
        </div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h3 className="text-white text-2xl font-bold mb-4">
              {language === 'tr' ? '🚗 Hemen Katıl, Hemen Kazan!' : '🚗 Join Now, Start Earning!'}
            </h3>
            <Button 
              onClick={redirectToRegistration}
              className="bg-white text-blue-600 hover:bg-gray-100 font-bold py-4 px-8 rounded-2xl text-xl shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-110 animate-bounce"
            >
              <Users className="mr-2 h-6 w-6" />
              {currentContent.ctaSecondary}
            </Button>
          </motion.div>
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
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto mt-12"
          >
            <div className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-300 rounded-2xl p-6 shadow-xl">
              <div className="flex items-center justify-center gap-2 mb-4">
                <span className="text-3xl animate-bounce">💰</span>
                <h3 className="font-black text-gray-900 text-xl">{language === 'tr' ? 'Kazanç Örneği' : 'Earnings Example'}</h3>
                <span className="text-3xl animate-bounce" style={{animationDelay: '0.5s'}}>💰</span>
              </div>
              <div className="space-y-3 bg-white rounded-xl p-4 shadow-inner">
                <div className="flex justify-between text-lg items-center">
                  <span className="flex items-center gap-2">
                    <span>💳</span>
                    {language === 'tr' ? 'Yolcu öder:' : 'Passenger paid:'}
                  </span>
                  <span className="font-bold bg-blue-100 px-3 py-1 rounded-lg">€25.00</span>
                </div>
                <div className="flex justify-between text-red-600 items-center">
                  <span className="flex items-center gap-2">
                    <span>📱</span>
                    {language === 'tr' ? 'Uygulama komisyonu (%5):' : 'App commission (5%):'}
                  </span>
                  <span className="bg-red-100 px-3 py-1 rounded-lg">-€1.25</span>
                </div>
                <div className="border-t-2 border-green-300 pt-3 flex justify-between items-center">
                  <span className="flex items-center gap-2 text-green-600 font-bold text-xl">
                    <span>🎉</span>
                    {language === 'tr' ? 'Senin kazancın:' : 'You earned:'}
                  </span>
                  <span className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-lg font-black text-xl shadow-lg animate-pulse">€23.75</span>
                </div>
              </div>
            </div>
          </motion.div>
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
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <a href={`https://wa.me/${currentContent.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 text-gray-300 hover:text-white">
                <MessageCircle className="h-5 w-5" />
                WhatsApp: {currentContent.phoneNumber}
              </a>
              <a href={`mailto:${currentContent.emailAddress}`} className="flex items-center justify-center gap-2 text-gray-300 hover:text-white">
                <span>✉️</span>
                {currentContent.emailAddress}
              </a>
              <div className="flex items-center justify-center gap-2 text-gray-300">
                <MapPin className="h-5 w-5" />
                {language === 'tr' ? 'Kuzey Kıbrıs (KKTC)' : 'Northern Cyprus'}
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