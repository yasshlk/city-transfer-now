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
      <section className="relative min-h-screen flex items-center justify-center bg-white">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <Badge className="mb-8 bg-green-100 text-green-800 border-green-300 px-6 py-3 text-lg font-semibold rounded-full">
              🚖 Join Takzira - Northern Cyprus
            </Badge>
            
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-gray-900 mb-8 leading-tight">
              Drive.<br/>
              <span className="text-blue-600">Earn.</span><br/>
              <span className="text-green-600">Succeed.</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-700 mb-12 max-w-2xl mx-auto font-medium">
              Connect with passengers, set your schedule, keep 95% of every ride
            </p>

            <div className="bg-blue-50 border-2 border-blue-200 rounded-3xl p-8 mb-12 max-w-2xl mx-auto">
              <p className="text-blue-900 text-lg font-semibold mb-2">🎁 Launch Bonus</p>
              <p className="text-2xl font-black text-blue-600 mb-2">
                First 50 drivers get €500 welcome bonus
              </p>
              <p className="text-blue-700">No hidden fees • No commission on first month</p>
            </div>

            <Button 
              onClick={scrollToForm}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-6 px-12 rounded-2xl text-xl shadow-lg hover:shadow-xl transition-all duration-300 min-w-[300px]"
            >
              Start Earning Today
              <ArrowRight className="ml-3 h-6 w-6" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-6xl font-black text-gray-900 mb-6">
              Why Drivers Choose Us
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Better earning potential with complete transparency
            </p>
          </motion.div>

          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Benefit 1 */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="bg-green-100 w-24 h-24 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <DollarSign className="h-12 w-12 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Higher Earnings</h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Keep 95% of fare + tips. Average €200-400 per week working part-time
                </p>
              </motion.div>

              {/* Benefit 2 */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="bg-blue-100 w-24 h-24 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Clock className="h-12 w-12 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Full Flexibility</h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Work when you want. No minimum hours. Turn on/off availability anytime
                </p>
              </motion.div>

              {/* Benefit 3 */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="bg-purple-100 w-24 h-24 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Smartphone className="h-12 w-12 text-purple-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Simple Technology</h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Easy-to-use app. GPS navigation included. 24/7 technical support
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Business Model Explanation */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-6xl font-black text-gray-900 mb-6">
              How Takzira Works
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              A simple ride-sharing platform connecting drivers with passengers in Northern Cyprus
            </p>
          </motion.div>

          {/* Business Flow Diagram */}
          <div className="max-w-6xl mx-auto mb-16">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
              
              {/* Passenger Side */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="bg-green-100 w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Users className="h-16 w-16 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Passengers</h3>
                <div className="space-y-3 text-gray-700">
                  <p className="bg-white rounded-lg p-3 border">📱 Book rides via app</p>
                  <p className="bg-white rounded-lg p-3 border">💰 Pay drivers directly</p>
                  <p className="bg-white rounded-lg p-3 border">⭐ Rate their experience</p>
                </div>
              </motion.div>

              {/* Platform/Flow */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="bg-blue-600 rounded-3xl p-8 text-white">
                  <h3 className="text-3xl font-bold mb-6">Takzira Platform</h3>
                  <div className="space-y-4">
                    <div className="bg-white/20 rounded-lg p-4">
                      <p className="font-semibold">🔄 Matches riders & drivers</p>
                    </div>
                    <div className="bg-white/20 rounded-lg p-4">
                      <p className="font-semibold">📍 Real-time GPS tracking</p>
                    </div>
                    <div className="bg-white/20 rounded-lg p-4">
                      <p className="font-semibold">💳 Handles payments</p>
                    </div>
                    <div className="bg-white/20 rounded-lg p-4">
                      <p className="font-semibold">🛡️ Safety & support</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Driver Side */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="bg-blue-100 w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Car className="h-16 w-16 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">You (Driver)</h3>
                <div className="space-y-3 text-gray-700">
                  <p className="bg-white rounded-lg p-3 border">📱 Get ride requests</p>
                  <p className="bg-white rounded-lg p-3 border">🚗 Pick up passengers</p>
                  <p className="bg-white rounded-lg p-3 border">💰 Keep 95% of fare</p>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Revenue Model */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            viewport={{ once: true }}
            className="bg-white rounded-3xl p-8 max-w-4xl mx-auto border-2 border-blue-200"
          >
            <h3 className="text-3xl font-bold text-center text-gray-900 mb-8">Your Earnings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div>
                <div className="text-6xl font-black text-green-600 mb-4">95%</div>
                <p className="text-xl text-gray-700 mb-4">You keep 95% of every ride fare</p>
                <p className="text-gray-600">Passengers pay you directly - no waiting for payouts</p>
              </div>
              <div className="bg-gray-50 rounded-2xl p-6">
                <h4 className="text-lg font-bold text-gray-900 mb-4">Example Earnings:</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Ride fare: €20</span>
                    <span className="font-bold">€20.00</span>
                  </div>
                  <div className="flex justify-between text-red-600">
                    <span>Platform fee (5%):</span>
                    <span>-€1.00</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between text-green-600 font-bold text-lg">
                    <span>You earn:</span>
                    <span>€19.00</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Testimonial Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center"
          >
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-16">
              What Drivers Say
            </h2>
            
            <div className="bg-blue-50 border-2 border-blue-200 rounded-3xl p-8 md:p-12">
              <div className="flex justify-center mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-8 w-8 text-yellow-500 fill-current" />
                ))}
              </div>
              
              <blockquote className="text-2xl md:text-3xl text-gray-800 mb-8 font-medium leading-relaxed">
                "I earn €300+ per week working just evenings. The platform fee is fair and passengers pay me directly. Best decision I made this year!"
              </blockquote>
              
              <div className="flex items-center justify-center gap-6">
                <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-2xl">MH</span>
                </div>
                <div className="text-left">
                  <p className="text-xl font-bold text-gray-900">Mehmet Hasan</p>
                  <p className="text-gray-600">Driver since 2024, Famagusta</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Registration Form Section */}
      <section id="registration-form" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-6xl font-black text-gray-900 mb-6">
              Start Earning Today
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Quick registration • Instant approval • Start earning within 24 hours
            </p>
          </motion.div>

          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-3xl p-8 border-2 border-blue-200">
              <div className="text-center mb-8">
                <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Car className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Driver Application
                </h3>
                <p className="text-gray-600">
                  Takes less than 3 minutes to complete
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

      {/* FAQ Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">
              Common Questions
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to know before you start
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto space-y-6">
            {[
              {
                question: "How much can I earn?",
                answer: "Drivers typically earn €200-400 per week part-time. You keep 95% of every fare plus 100% of tips. Peak hours (evenings, weekends) offer higher demand."
              },
              {
                question: "How do payments work?",
                answer: "Passengers pay you directly in cash at the end of each ride. No waiting for payouts or bank transfers. You get paid immediately after every trip."
              },
              {
                question: "What are the requirements?",
                answer: "Valid driver's license, clean driving record, vehicle insurance, and a smartphone. Your car must be 2010 or newer with working AC and 4+ seats."
              },
              {
                question: "Is there support available?",
                answer: "Yes! 24/7 driver support via WhatsApp, phone, and in-app chat. We also provide GPS navigation, safety features, and technical assistance anytime."
              }
            ].map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-gray-50 rounded-2xl p-6 border border-gray-200"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  {faq.question}
                </h3>
                <p className="text-gray-700 leading-relaxed text-lg">
                  {faq.answer}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h3 className="text-3xl font-bold mb-6">Ready to Start Earning?</h3>
            <p className="text-xl text-gray-300 mb-8">
              Join hundreds of drivers already earning with Takzira
            </p>
            
            <Button 
              onClick={scrollToForm}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-2xl text-lg mb-12"
            >
              Apply Now - It's Free
            </Button>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <div>
                <h4 className="text-lg font-semibold mb-4 text-blue-400">Contact</h4>
                <div className="space-y-2 text-gray-300">
                  <p>📱 +90 533 XXX XX XX</p>
                  <p>✉️ drivers@takzira.com</p>
                  <p>📍 Northern Cyprus</p>
                </div>
              </div>
              
              <div>
                <h4 className="text-lg font-semibold mb-4 text-blue-400">Support</h4>
                <div className="space-y-2 text-gray-300">
                  <p>24/7 Driver Support</p>
                  <p>WhatsApp Help</p>
                  <p>Technical Assistance</p>
                </div>
              </div>
              
              <div>
                <h4 className="text-lg font-semibold mb-4 text-blue-400">Company</h4>
                <div className="space-y-2 text-gray-300">
                  <p>About Takzira</p>
                  <p>Safety Guidelines</p>
                  <p>Terms & Conditions</p>
                </div>
              </div>
            </div>
            
            <div className="border-t border-gray-700 pt-8 text-gray-400">
              <p>&copy; 2024 Takzira. All rights reserved. Northern Cyprus's leading ride-sharing platform.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage; 