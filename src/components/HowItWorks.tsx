import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CreditCard, Car, Phone, CheckCircle } from 'lucide-react';

export default function HowItWorks() {
  const { t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);

  const steps = [
    {
      icon: <CreditCard className="h-8 w-8 text-blue-600" />,
      title: t('howItWorksStep1'),
      description: "Secure online payment for 10% booking fee",
      step: "1"
    },
    {
      icon: <Car className="h-8 w-8 text-green-600" />,
      title: t('howItWorksStep2'),
      description: "Pay remaining amount directly to driver",
      step: "2"
    },
    {
      icon: <Phone className="h-8 w-8 text-orange-600" />,
      title: t('howItWorksStep3'),
      description: "Get confirmation and pickup details",
      step: "3"
    }
  ];

  // Auto-slide every 4 seconds (only when autoplay is on)
  useEffect(() => {
    if (!isAutoPlay) return;
    
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % steps.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [steps.length, isAutoPlay]);

  // Handle manual slide change
  const handleSlideChange = (index: number) => {
    setCurrentSlide(index);
    setIsAutoPlay(false); // Stop auto-play when user manually controls
    
    // Resume auto-play after 10 seconds of inactivity
    setTimeout(() => setIsAutoPlay(true), 10000);
  };

  return (
    <section className="py-6 md:py-12 bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-6 md:mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            {t('how_it_works_title')}
          </h2>
          <p className="text-sm md:text-lg text-gray-600 max-w-2xl mx-auto">
            Simple, secure booking in 3 steps
          </p>
        </div>

        {/* Mobile: Auto-sliding cards | Desktop: Grid */}
        <div className="md:hidden">
          <div className="relative overflow-hidden">
            {/* Sliding container */}
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {steps.map((step, index) => (
                <div key={index} className="w-full flex-shrink-0 px-4">
                  <div className="bg-white rounded-lg p-6 shadow-lg mx-auto max-w-sm">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm">
                        {step.step}
                      </div>
                      <div className="flex-shrink-0">
                        {React.cloneElement(step.icon, { className: "h-6 w-6" })}
                      </div>
                    </div>
                    <h3 className="font-semibold text-lg text-gray-900 mb-2">
                      {step.title}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Dots navigation */}
            <div className="flex justify-center gap-2 mt-6">
              {steps.map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleSlideChange(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    currentSlide === index 
                      ? 'bg-primary scale-125' 
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                  aria-label={`Go to step ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Desktop: Grid layout */}
        <div className="hidden md:grid grid-cols-3 gap-6 max-w-4xl mx-auto">
          {steps.map((step, index) => (
            <Card key={index} className="relative bg-white shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="text-center pb-4">
                <div className="relative">
                  <div className="absolute -top-4 -right-4 bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm">
                    {step.step}
                  </div>
                  <div className="flex justify-center mb-4">
                    {step.icon}
                  </div>
                  <CardTitle className="text-lg font-semibold text-gray-900">
                    {step.title}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600 text-sm">
                  {step.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-4 md:mt-10 text-center">
          <div className="inline-flex items-center bg-green-100 text-green-800 px-3 py-1 md:px-4 md:py-2 rounded-full">
            <CheckCircle className="h-4 w-4 md:h-5 md:w-5 mr-2" />
            <span className="font-medium text-xs md:text-sm">Safe, reliable, and professional service</span>
          </div>
        </div>
      </div>
    </section>
  );
} 