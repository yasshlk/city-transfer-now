import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { 
  Upload, 
  User, 
  Car, 
  MapPin, 
  Clock, 
  FileText, 
  AlertTriangle, 
  Loader2, 
  X, 
  CheckCircle, 
  AlertCircle, 
  ArrowLeft, 
  ArrowRight, 
  Globe,
  Shield,
  Award,
  TrendingUp,
  Star,
  Phone,
  Mail,
  Calendar,
  Zap,
  Target,
  Users,
  Car as CarIcon,
  MapPin as MapPinIcon,
  Clock as ClockIcon,
  Shield as ShieldIcon,
  Award as AwardIcon,
  Star as StarIcon
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface EnhancedDriverRegistrationProps {
  onSubmit?: (data: any) => void;
  isLoading?: boolean;
}

export function EnhancedDriverRegistration({ onSubmit, isLoading = false }: EnhancedDriverRegistrationProps) {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;

  const renderStepIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-900">Join Our Professional Team</h2>
        <div className="text-sm text-gray-600">Step {currentStep} of {totalSteps}</div>
      </div>
      <div className="flex items-center gap-2">
        {Array.from({ length: totalSteps }, (_, i) => (
          <div
            key={i}
            className={`flex-1 h-2 rounded-full transition-all duration-300 ${
              i + 1 <= currentStep ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>
    </div>
  );

  const renderBenefits = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 hover:shadow-lg transition-all duration-300">
        <CardContent className="p-6 text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <AwardIcon className="h-6 w-6 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Competitive Earnings</h3>
          <p className="text-sm text-gray-600">Earn up to 80% of each ride with flexible payment schedules</p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 hover:shadow-lg transition-all duration-300">
        <CardContent className="p-6 text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldIcon className="h-6 w-6 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Professional Support</h3>
          <p className="text-sm text-gray-600">24/7 support team and comprehensive insurance coverage</p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200 hover:shadow-lg transition-all duration-300">
        <CardContent className="p-6 text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ClockIcon className="h-6 w-6 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Flexible Schedule</h3>
          <p className="text-sm text-gray-600">Work when you want, choose your own hours and areas</p>
        </CardContent>
      </Card>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <User className="h-8 w-8 text-white" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Personal Information</h3>
        <p className="text-gray-600">Let's start with your basic details</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <User className="h-4 w-4 text-blue-500" />
            Full Name
          </Label>
          <Input placeholder="Enter your full name" className="h-12" />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-green-500" />
            Phone Number
          </Label>
          <Input placeholder="+90 533 123 4567" className="h-12" />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-purple-500" />
            Email Address
          </Label>
          <Input placeholder="your.email@example.com" className="h-12" />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-orange-500" />
            License Number
          </Label>
          <Input placeholder="Enter your driver's license number" className="h-12" />
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <CarIcon className="h-8 w-8 text-white" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Vehicle Information</h3>
        <p className="text-gray-600">Tell us about your vehicle</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <CarIcon className="h-4 w-4 text-blue-500" />
            Vehicle Brand & Model
          </Label>
          <Input placeholder="e.g., Toyota Camry" className="h-12" />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-green-500" />
            License Plate
          </Label>
          <Input placeholder="34 ABC 123" className="h-12" />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Users className="h-4 w-4 text-purple-500" />
            Number of Seats
          </Label>
          <Select>
            <SelectTrigger className="h-12">
              <SelectValue placeholder="Select seats" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="4">4 Seats</SelectItem>
              <SelectItem value="5">5 Seats</SelectItem>
              <SelectItem value="6">6 Seats</SelectItem>
              <SelectItem value="7">7 Seats</SelectItem>
              <SelectItem value="8">8 Seats</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-yellow-500" />
            Air Conditioning
          </Label>
          <div className="flex items-center space-x-2">
            <Switch />
            <span className="text-sm text-gray-600">Vehicle has AC</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-violet-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <ClockIcon className="h-8 w-8 text-white" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Availability & Preferences</h3>
        <p className="text-gray-600">Set your working hours and preferences</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <ClockIcon className="h-4 w-4 text-blue-500" />
            Start Time
          </Label>
          <Input type="time" className="h-12" />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <ClockIcon className="h-4 w-4 text-green-500" />
            End Time
          </Label>
          <Input type="time" className="h-12" />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <MapPinIcon className="h-4 w-4 text-purple-500" />
            Service Areas
          </Label>
          <Select>
            <SelectTrigger className="h-12">
              <SelectValue placeholder="Select service areas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="airport">Airport Transfers</SelectItem>
              <SelectItem value="city">City Transfers</SelectItem>
              <SelectItem value="both">Both</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-orange-500" />
            Languages
          </Label>
          <div className="space-y-2">
            {['English', 'Turkish', 'German', 'Russian', 'Arabic'].map((lang) => (
              <div key={lang} className="flex items-center space-x-2">
                <Checkbox id={lang.toLowerCase()} />
                <Label htmlFor={lang.toLowerCase()} className="text-sm">{lang}</Label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Upload className="h-8 w-8 text-white" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Documents & Agreement</h3>
        <p className="text-gray-600">Upload required documents and accept terms</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-blue-500" />
            Driver's License
          </Label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
            <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Click to upload or drag and drop</p>
            <p className="text-xs text-gray-500 mt-1">PDF, JPG, PNG up to 5MB</p>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-green-500" />
            ID Document
          </Label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-500 transition-colors">
            <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Click to upload or drag and drop</p>
            <p className="text-xs text-gray-500 mt-1">PDF, JPG, PNG up to 5MB</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Checkbox id="terms" />
          <Label htmlFor="terms" className="text-sm">
            I agree to the terms and conditions and privacy policy
          </Label>
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox id="background" />
          <Label htmlFor="background" className="text-sm">
            I consent to background check and verification
          </Label>
        </div>
      </div>
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      case 4:
        return renderStep4();
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-4xl mx-auto shadow-2xl bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users className="h-10 w-10 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Join Our Professional Team
            </CardTitle>
            <p className="text-gray-600 mt-2">
              Become a licensed driver and start earning with our premium transfer service
            </p>
          </CardHeader>

          <CardContent className="px-8 pb-8">
            {renderStepIndicator()}
            {renderBenefits()}
            {renderCurrentStep()}

            <div className="flex justify-between items-center mt-8 pt-6 border-t">
              {currentStep > 1 && (
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </Button>
              )}

              <div className="flex-1" />

              {currentStep < totalSteps ? (
                <Button
                  onClick={() => setCurrentStep(currentStep + 1)}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={() => onSubmit?.({})}
                  disabled={isLoading}
                  className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      Submit Application
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 