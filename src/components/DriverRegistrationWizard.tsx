import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
  Star as StarIcon,
  CheckCircle as CheckCircleIcon,
  Info,
  AlertCircle as AlertCircleIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';
import { registerDriver, DriverRegistrationData } from '@/services/driverService';
import { logger } from '@/lib/logger';

interface DriverRegistrationWizardProps {
  onSuccess?: (driverId: number) => void;
  onError?: (error: string) => void;
}

export const DriverRegistrationWizard: React.FC<DriverRegistrationWizardProps> = ({
  onSuccess,
  onError
}) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState<DriverRegistrationData>({
    fullName: '',
    whatsapp: '',
    email: '',
    licenseNumber: '',
    experience: '',
    vehicleBrand: '',
    licensePlate: '',
    seats: '',
    hasAC: false,
    languages: [],
    airportTransfers: false,
    operationStartTime: '',
    operationEndTime: '',
    availableDays: {
      monday: false,
      tuesday: false,
      wednesday: false,
      thursday: false,
      friday: false,
      saturday: false,
      sunday: false
    },
    licenseFile: undefined,
    idFile: undefined,
    acceptTerms: false
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [currentStep, setCurrentStep] = useState(1);
  const [submissionProgress, setSubmissionProgress] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const totalSteps = 5;

  const handleInputChange = (field: keyof DriverRegistrationData, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleLanguageChange = (language: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      languages: checked 
        ? [...prev.languages, language]
        : prev.languages.filter(lang => lang !== language)
    }));
  };

  const handleAirportTransfersChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      airportTransfers: value === 'yes'
    }));
  };

  const handleDayChange = (day: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      availableDays: { ...prev.availableDays, [day]: checked }
    }));
  };

  const handleFileChange = (type: 'licenseFile' | 'idFile', file: File | null) => {
    if (file) {
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('File must be JPEG, PNG, or PDF');
        return;
      }

      // Simulate upload progress
      setUploadProgress(prev => ({ ...prev, [type]: 0 }));
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          const current = prev[type] || 0;
          if (current >= 100) {
            clearInterval(interval);
            return prev;
          }
          return { ...prev, [type]: current + 10 };
        });
      }, 100);
    }
    
    setFormData(prev => ({ ...prev, [type]: file || undefined }));
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1: // Personal Information
        if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
        if (!formData.whatsapp.trim()) newErrors.whatsapp = 'WhatsApp number is required';
        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          newErrors.email = 'Invalid email format';
        }
        break;

      case 2: // Driver Information
        if (!formData.licenseNumber.trim()) newErrors.licenseNumber = 'License number is required';
        if (!formData.experience) newErrors.experience = 'Experience is required';
        break;

      case 3: // Vehicle Information
        if (!formData.vehicleBrand.trim()) newErrors.vehicleBrand = 'Vehicle brand is required';
        if (!formData.licensePlate.trim()) newErrors.licensePlate = 'License plate is required';
        if (!formData.seats) newErrors.seats = 'Number of seats is required';
        break;

      case 4: // Availability
        if (!formData.operationStartTime) newErrors.operationStartTime = 'Start time is required';
        if (!formData.operationEndTime) newErrors.operationEndTime = 'End time is required';
        if (Object.values(formData.availableDays).every(day => !day)) {
          newErrors.availableDays = 'Select at least one available day';
        }
        break;

      case 5: // Documents
        if (!formData.licenseFile) newErrors.licenseFile = 'License file is required';
        if (!formData.idFile) newErrors.idFile = 'ID file is required';
        if (!formData.acceptTerms) newErrors.acceptTerms = 'You must accept the terms';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const resetForm = () => {
    setFormData({
      fullName: '',
      whatsapp: '',
      email: '',
      licenseNumber: '',
      experience: '',
      vehicleBrand: '',
      licensePlate: '',
      seats: '',
      hasAC: false,
      languages: [],
      airportTransfers: false,
      operationStartTime: '',
      operationEndTime: '',
      availableDays: {
        monday: false,
        tuesday: false,
        wednesday: false,
        thursday: false,
        friday: false,
        saturday: false,
        sunday: false
      },
      licenseFile: undefined,
      idFile: undefined,
      acceptTerms: false
    });
    setErrors({});
    setCurrentStep(1);
    setIsSuccess(false);
    setSubmissionProgress(0);
    setUploadProgress({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep(currentStep)) {
      return;
    }

    setIsSubmitting(true);
    setSubmissionProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setSubmissionProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      logger.info('Starting driver registration', { step: currentStep });

      const result = await registerDriver(formData);

      clearInterval(progressInterval);
      setSubmissionProgress(100);

      if (result.success) {
        setIsSuccess(true);
        toast.success('Registration submitted successfully! We will contact you soon.');
        onSuccess?.(result.driverId!);
        logger.info('Driver registration successful', { driverId: result.driverId });
      } else {
        throw new Error(result.error || 'Registration failed');
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      logger.error('Driver registration error:', error);
      toast.error(errorMessage);
      onError?.(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStepIcon = (step: number) => {
    switch (step) {
      case 1: return <User className="h-5 w-5" />;
      case 2: return <Shield className="h-5 w-5" />;
      case 3: return <Car className="h-5 w-5" />;
      case 4: return <Clock className="h-5 w-5" />;
      case 5: return <FileText className="h-5 w-5" />;
      default: return <User className="h-5 w-5" />;
    }
  };

  const getStepTitle = (step: number) => {
    switch (step) {
      case 1: return t('personal_information');
      case 2: return t('driver_information');
      case 3: return t('vehicle_information');
      case 4: return t('availability');
      case 5: return t('documents');
      default: return '';
    }
  };

  const renderStepIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-900">{t('join_our_team')}</h2>
        <div className="text-sm text-gray-600">{t('step')} {currentStep} {t('of')} {totalSteps}</div>
      </div>
      
      {/* Progress Bar */}
      <div className="mb-4">
        <Progress value={(currentStep / totalSteps) * 100} className="h-2" />
      </div>

      {/* Step Indicators */}
      <div className="flex items-center justify-between">
        {Array.from({ length: totalSteps }, (_, i) => (
          <div key={i} className="flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-all duration-300 ${
              i + 1 < currentStep 
                ? 'bg-green-500 text-white' 
                : i + 1 === currentStep 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-200 text-gray-500'
            }`}>
              {i + 1 < currentStep ? (
                <CheckCircleIcon className="h-5 w-5" />
              ) : (
                getStepIcon(i + 1)
              )}
            </div>
            <span className={`text-xs text-center ${
              i + 1 === currentStep ? 'text-blue-600 font-medium' : 'text-gray-500'
            }`}>
              {getStepTitle(i + 1)}
            </span>
          </div>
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
          <h3 className="text-lg font-semibold text-gray-800 mb-2">{t('competitive_earnings')}</h3>
          <p className="text-sm text-gray-600">{t('earn_up_to_80')}</p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 hover:shadow-lg transition-all duration-300">
        <CardContent className="p-6 text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldIcon className="h-6 w-6 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">{t('professional_support')}</h3>
          <p className="text-sm text-gray-600">{t('support_team_insurance')}</p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200 hover:shadow-lg transition-all duration-300">
        <CardContent className="p-6 text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ClockIcon className="h-6 w-6 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">{t('flexible_hours')}</h3>
          <p className="text-sm text-gray-600">{t('work_your_schedule')}</p>
        </CardContent>
      </Card>
    </div>
  );

  if (isSuccess) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('registration_successful')}</h2>
          <p className="text-gray-600 mb-6">{t('registration_success_desc')}</p>
          
          <div className="space-y-4">
            <Alert className="bg-blue-50 border-blue-200">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                {t('next_steps_desc')}
              </AlertDescription>
            </Alert>
            
            <Button onClick={resetForm} variant="outline" className="w-full">
              {t('register_another_driver')}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      {renderStepIndicator()}
      
      {currentStep === 1 && renderBenefits()}

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {getStepIcon(currentStep)}
            {getStepTitle(currentStep)}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step content will be rendered here */}
            <div className="min-h-[400px]">
              {/* Step content will be implemented */}
            </div>

            {/* Navigation */}
            <div className="flex justify-between pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                {t('previous')}
              </Button>

              {currentStep < totalSteps ? (
                <Button
                  type="button"
                  onClick={nextStep}
                  className="flex items-center gap-2"
                >
                  {t('next')}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t('submitting')}
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      {t('submit_registration')}
                    </>
                  )}
                </Button>
              )}
            </div>

            {/* Progress indicator for submission */}
            {isSubmitting && (
              <div className="mt-4">
                <Progress value={submissionProgress} className="h-2" />
                <p className="text-sm text-gray-600 mt-2">{t('processing_registration')}</p>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default DriverRegistrationWizard; 