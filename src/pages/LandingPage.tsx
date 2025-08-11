import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Percent, 
  Gift, 
  Clock, 
  Smartphone, 
  DollarSign,
  CheckCircle,
  Phone,
  Mail,
  MapPin,
  Car,
  Upload,
  Star,
  ArrowRight,
  ChevronDown
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const LandingPage = () => {
  const { t } = useLanguage();
  const [bonusSpotsLeft, setBonusSpotsLeft] = useState(7);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    license: null as File | null,
    carModel: '',
    carPlate: ''
  });

  // Scroll to form function
  const scrollToForm = () => {
    const form = document.getElementById('registration-form');
    if (form) {
      form.scrollIntoView({ behavior: 'smooth' });
      setIsFormVisible(true);
    }
  };

  // Form submission handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Integrate with backend endpoint /api/register-driver
    console.log('Form submitted:', formData);
  };

  // File upload handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, license: file }));
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Sticky CTA Button - Mobile */}
      <div className="fixed bottom-4 left-4 right-4 z-50 md:hidden">
        <Button 
          onClick={scrollToForm}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 text-lg"
        >
          <Car className="mr-2 h-5 w-5" />
          Start Earning Today
        </Button>
      </div>

      {/* Hero Section */}
      <section className="pt-8 pb-12 bg-white">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl mx-auto"
          >
            <Badge className="mb-6 bg-green-100 text-green-800 border-green-300 px-4 py-2 text-sm font-semibold rounded-full">
              🚖 Drive with Takzira
            </Badge>
            
            <h1 className="text-3xl md:text-5xl font-black text-gray-900 mb-4 leading-tight">
              Earn €300+ Per Week<br/>
              <span className="text-blue-600">Driving in Cyprus</span>
            </h1>
            
            <p className="text-lg text-gray-700 mb-8 font-medium">
              Keep 95% of fares • Work your schedule • Get paid instantly
            </p>

            <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 mb-8">
              <p className="text-blue-900 font-semibold mb-1">🎁 Launch Bonus</p>
              <p className="text-xl font-black text-blue-600 mb-1">
                €500 welcome bonus
              </p>
              <p className="text-blue-700 text-sm">First 50 drivers only</p>
            </div>

            <Button 
              onClick={scrollToForm}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-2xl text-lg shadow-lg hover:shadow-xl transition-all duration-300"
            >
              Join Now - It's Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Quick Benefits */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="grid grid-cols-1 gap-4">
              
              <div className="bg-white rounded-2xl p-4 border border-gray-200 flex items-center gap-4">
                <div className="bg-green-100 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">Keep 95% of Fares</h3>
                  <p className="text-gray-600 text-sm">€200-400/week part-time</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-gray-200 flex items-center gap-4">
                <div className="bg-blue-100 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Clock className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">Work Your Schedule</h3>
                  <p className="text-gray-600 text-sm">No minimum hours required</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-gray-200 flex items-center gap-4">
                <div className="bg-purple-100 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Smartphone className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">Get Paid Instantly</h3>
                  <p className="text-gray-600 text-sm">Cash payments after each ride</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works - Simple Steps */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-gray-600">Simple 3-step process</p>
          </div>

          <div className="max-w-2xl mx-auto space-y-6">
            {/* Step 1 */}
            <div className="flex items-start gap-4 bg-gray-50 rounded-2xl p-4">
              <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold flex-shrink-0">
                1
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-1">Passenger requests ride</h3>
                <p className="text-gray-600 text-sm">Someone nearby needs a ride and sends request through app</p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex items-start gap-4 bg-gray-50 rounded-2xl p-4">
              <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold flex-shrink-0">
                2
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-1">You get notification</h3>
                <p className="text-gray-600 text-sm">Accept the ride and use GPS to pick them up</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex items-start gap-4 bg-gray-50 rounded-2xl p-4">
              <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold flex-shrink-0">
                3
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-1">Complete ride & get paid</h3>
                <p className="text-gray-600 text-sm">Drop off passenger, collect cash payment (keep 95%)</p>
              </div>
            </div>
          </div>

          {/* Earnings Example */}
          <div className="max-w-2xl mx-auto mt-8">
            <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6">
              <h3 className="font-bold text-gray-900 mb-4 text-center">💰 Example Earnings</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Passenger pays:</span>
                  <span className="font-bold">€20.00</span>
                </div>
                <div className="flex justify-between text-red-600 text-sm">
                  <span>App fee (5%):</span>
                  <span>-€1.00</span>
                </div>
                <div className="border-t pt-2 flex justify-between text-green-600 font-bold">
                  <span>You keep:</span>
                  <span>€19.00</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Testimonial */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white border-2 border-blue-200 rounded-2xl p-6 text-center">
              <div className="flex justify-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 text-yellow-500 fill-current" />
                ))}
              </div>
              
              <blockquote className="text-lg text-gray-800 mb-4 font-medium">
                "I earn €300+ per week working evenings. Best decision I made!"
              </blockquote>
              
              <div className="flex items-center justify-center gap-3">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">MH</span>
                </div>
                <div className="text-left">
                  <p className="font-bold text-gray-900">Mehmet H.</p>
                  <p className="text-gray-600 text-sm">Driver, Famagusta</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Registration Form Section */}
      <section id="registration-form" className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-4">
              Join Now - It's Free
            </h2>
            <p className="text-gray-600">
              Quick 2-minute application • Start earning this week
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Car className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">
                  Driver Registration
                </h3>
                <p className="text-gray-600 text-sm">
                  Fill out basic info to get started
                </p>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                        Full Name *
                      </Label>
                      <Input
                        id="name"
                        type="text"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        required
                        className="border-gray-300 focus:border-primary focus:ring-primary"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                        Phone Number *
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+90 5XX XXX XX XX"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        required
                        className="border-gray-300 focus:border-primary focus:ring-primary"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="border-gray-300 focus:border-primary focus:ring-primary"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="license" className="text-sm font-medium text-gray-700">
                      Driver License *
                    </Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary transition-colors">
                      <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 mb-2">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">
                        PNG, JPG, PDF up to 5MB
                      </p>
                      <Input
                        id="license"
                        type="file"
                        accept=".png,.jpg,.jpeg,.pdf"
                        onChange={handleFileUpload}
                        required
                        className="hidden"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="carModel" className="text-sm font-medium text-gray-700">
                        Car Model *
                      </Label>
                      <Input
                        id="carModel"
                        type="text"
                        placeholder="e.g., Mercedes E-Class"
                        value={formData.carModel}
                        onChange={(e) => setFormData(prev => ({ ...prev, carModel: e.target.value }))}
                        required
                        className="border-gray-300 focus:border-primary focus:ring-primary"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="carPlate" className="text-sm font-medium text-gray-700">
                        License Plate *
                      </Label>
                      <Input
                        id="carPlate"
                        type="text"
                        placeholder="e.g., TC 1234"
                        value={formData.carPlate}
                        onChange={(e) => setFormData(prev => ({ ...prev, carPlate: e.target.value }))}
                        required
                        className="border-gray-300 focus:border-primary focus:ring-primary"
                      />
                    </div>
                  </div>

                  <Button 
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 text-lg"
                  >
                    <CheckCircle className="mr-2 h-5 w-5" />
                    Complete Registration
                  </Button>

                  <p className="text-xs text-gray-500 text-center">
                    By registering, you agree to our Terms of Service and Privacy Policy
                  </p>
                </form>
            </div>
          </div>
        </div>
      </section>

      {/* Quick FAQ */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-6 text-center">Quick Questions</h2>
            
            <div className="space-y-4">
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <h3 className="font-bold text-gray-900 mb-2">💰 How much can I earn?</h3>
                <p className="text-gray-600 text-sm">€200-400/week part-time. Keep 95% of fares + 100% tips.</p>
              </div>
              
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <h3 className="font-bold text-gray-900 mb-2">📱 What do I need?</h3>
                <p className="text-gray-600 text-sm">Valid license, insured car (2010+), smartphone. That's it!</p>
              </div>
              
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <h3 className="font-bold text-gray-900 mb-2">💳 How do I get paid?</h3>
                <p className="text-gray-600 text-sm">Cash directly from passengers after each ride. No waiting.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simple Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-xl font-bold mb-4">Ready to Start?</h3>
            
            <Button 
              onClick={scrollToForm}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-2xl text-lg mb-8"
            >
              Join Now - It's Free
            </Button>
            
            <div className="space-y-2 text-gray-300 text-sm mb-8">
              <p>📱 +90 533 XXX XX XX</p>
              <p>✉️ drivers@takzira.com</p>
              <p>📍 Northern Cyprus</p>
            </div>
            
            <div className="border-t border-gray-700 pt-6 text-gray-400 text-sm">
              <p>&copy; 2024 Takzira. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage; 