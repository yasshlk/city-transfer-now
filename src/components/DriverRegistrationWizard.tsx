import React, { useState, useCallback, useEffect } from 'react';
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
  AlertCircle as AlertCircleIcon,
  CreditCard,
  FileCheck,
  Camera,
  Briefcase,
  Route,
  Plane,
  Building,
  Navigation,
  Settings,
  Heart,
  AlertOctagon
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
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [errorAlertMessage, setErrorAlertMessage] = useState('');
  const totalSteps = 5;

  // Auto-scroll to first error field when errors change
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      const firstErrorField = Object.keys(errors)[0];
      const errorElement = document.getElementById(firstErrorField);
      if (errorElement) {
        errorElement.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
        errorElement.focus();
      }
    }
  }, [errors]);

  const handleInputChange = (field: keyof DriverRegistrationData, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    // Hide error alert when user starts correcting
    if (showErrorAlert) {
      setShowErrorAlert(false);
    }
  };

  const handleLanguageChange = (language: string, checked: boolean) => {
    const currentLanguages = formData.languages || [];
    if (checked) {
      setFormData(prev => ({ ...prev, languages: [...currentLanguages, language] }));
    } else {
      setFormData(prev => ({ ...prev, languages: currentLanguages.filter(l => l !== language) }));
    }
    // Clear language error when user makes changes
    if (errors.languages) {
      setErrors(prev => ({ ...prev, languages: '' }));
    }
  };

  const handleAirportTransfersChange = (value: string) => {
    setFormData(prev => ({ ...prev, airportTransfers: value === 'yes' }));
  };

  const handleDayChange = (day: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      availableDays: {
        ...prev.availableDays,
        [day]: checked
      }
    }));
    // Clear available days error when user makes changes
    if (errors.availableDays) {
      setErrors(prev => ({ ...prev, availableDays: '' }));
    }
  };

  const handleFileChange = (type: 'licenseFile' | 'idFile', file: File | null) => {
    if (file) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        const errorMsg = 'File size must be less than 5MB';
        setErrors(prev => ({ ...prev, [type]: errorMsg }));
        setErrorAlertMessage(errorMsg);
        setShowErrorAlert(true);
        return;
      }
      
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        const errorMsg = 'Please upload a valid image (JPEG, PNG) or PDF file';
        setErrors(prev => ({ ...prev, [type]: errorMsg }));
        setErrorAlertMessage(errorMsg);
        setShowErrorAlert(true);
        return;
      }

      setFormData(prev => ({ ...prev, [type]: file }));
      setUploadProgress(prev => ({ ...prev, [type]: 0 }));
      
      // Simulate upload progress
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
    } else {
      setFormData(prev => ({ ...prev, [type]: undefined }));
      setUploadProgress(prev => ({ ...prev, [type]: 0 }));
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1: // Personal Information
        if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
        if (!formData.whatsapp.trim()) newErrors.whatsapp = 'WhatsApp number is required';
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        if (!formData.licenseNumber.trim()) newErrors.licenseNumber = 'License number is required';
        break;
      
      case 2: // Vehicle Information
        if (!formData.vehicleBrand.trim()) newErrors.vehicleBrand = 'Vehicle brand is required';
        if (!formData.licensePlate.trim()) newErrors.licensePlate = 'License plate is required';
        if (!formData.seats) newErrors.seats = 'Number of seats is required';
        break;
      
      case 3: // Experience & Services
        if (!formData.experience) newErrors.experience = 'Years of experience is required';
        if (formData.languages.length === 0) newErrors.languages = 'At least one language is required';
        break;
      
      case 4: // Availability
        if (!formData.operationStartTime) newErrors.operationStartTime = 'Start time is required';
        if (!formData.operationEndTime) newErrors.operationEndTime = 'End time is required';
        const hasAvailableDays = Object.values(formData.availableDays).some(day => day);
        if (!hasAvailableDays) newErrors.availableDays = 'At least one day must be selected';
        break;
      
      case 5: // Documents
        if (!formData.licenseFile) newErrors.licenseFile = 'License file is required';
        if (!formData.idFile) newErrors.idFile = 'ID file is required';
        if (!formData.acceptTerms) newErrors.acceptTerms = 'You must accept the terms and conditions';
        break;
    }

    setErrors(newErrors);
    
    // Show error alert if there are validation errors
    if (Object.keys(newErrors).length > 0) {
      const firstError = Object.values(newErrors)[0];
      setErrorAlertMessage(`Please fix the following errors: ${firstError}`);
      setShowErrorAlert(true);
    } else {
      setShowErrorAlert(false);
    }
    
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
      setShowErrorAlert(false);
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    setShowErrorAlert(false);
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
    setUploadProgress({});
    setShowErrorAlert(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep(currentStep)) {
      return;
    }

    setIsSubmitting(true);
    setSubmissionProgress(0);
    setShowErrorAlert(false);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setSubmissionProgress(prev => {
          if (prev >= 100) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      const response = await registerDriver(formData);
      
      clearInterval(progressInterval);
      setSubmissionProgress(100);

      if (response.success) {
        setIsSuccess(true);
        toast.success('Registration submitted successfully!');
        onSuccess?.(response.driverId);
      } else {
        // Handle specific error types with better error messages
        let errorMessage = response.error || 'Registration failed';
        
        if (errorMessage.includes('license number') || errorMessage.includes('license_number')) {
          errorMessage = 'This license number is already registered. Please use a different license.';
          setCurrentStep(1);
          setErrors({ licenseNumber: errorMessage });
        } else if (errorMessage.includes('license plate') || errorMessage.includes('license_plate')) {
          errorMessage = 'This license plate is already registered. Please use a different vehicle.';
          setCurrentStep(2);
          setErrors({ licensePlate: errorMessage });
        } else if (errorMessage.includes('phone') || errorMessage.includes('whatsapp')) {
          errorMessage = 'This phone number is already registered. Please use a different number.';
          setCurrentStep(1);
          setErrors({ whatsapp: errorMessage });
        } else if (errorMessage.includes('email')) {
          errorMessage = 'This email address is already registered. Please use a different email.';
          setCurrentStep(1);
          setErrors({ email: errorMessage });
        }
        
        setErrorAlertMessage(errorMessage);
        setShowErrorAlert(true);
        onError?.(errorMessage);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      logger.error('Driver registration error:', error);
      setErrorAlertMessage(errorMessage);
      setShowErrorAlert(true);
      onError?.(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStepIcon = (step: number) => {
    const icons = [
      <User key="user" className="h-5 w-5" />,
      <Car key="car" className="h-5 w-5" />,
      <Briefcase key="briefcase" className="h-5 w-5" />,
      <Clock key="clock" className="h-5 w-5" />,
      <FileCheck key="filecheck" className="h-5 w-5" />
    ];
    return icons[step - 1] || <User className="h-5 w-5" />;
  };

  const getStepTitle = (step: number) => {
    const titles = [
      'Personal Information',
      'Vehicle Details',
      'Experience & Services',
      'Availability',
      'Documents & Terms'
    ];
    return titles[step - 1] || 'Step';
  };

  const renderStepIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {Array.from({ length: totalSteps }, (_, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep;
          
          return (
            <div key={stepNumber} className="flex items-center">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                isActive 
                  ? 'bg-blue-600 border-blue-600 text-white' 
                  : isCompleted 
                    ? 'bg-green-500 border-green-500 text-white'
                    : 'bg-gray-200 border-gray-300 text-gray-500'
              }`}>
                {isCompleted ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <span className="text-sm font-medium">{stepNumber}</span>
                )}
              </div>
              {stepNumber < totalSteps && (
                <div className={`w-16 h-1 mx-2 ${
                  isCompleted ? 'bg-green-500' : 'bg-gray-300'
                }`} />
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-4 text-center">
        <h2 className="text-lg font-semibold text-gray-800">
          Step {currentStep} of {totalSteps}: {getStepTitle(currentStep)}
        </h2>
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

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Personal Information</h3>
                <p className="text-sm text-gray-600">Tell us about yourself</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  placeholder="Enter your full name"
                  className={errors.fullName ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}
                />
                {errors.fullName && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.fullName}
                </p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="whatsapp">WhatsApp Number *</Label>
                <Input
                  id="whatsapp"
                  value={formData.whatsapp}
                  onChange={(e) => handleInputChange('whatsapp', e.target.value)}
                  placeholder="+90 5XX XXX XXXX"
                  className={errors.whatsapp ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}
                />
                {errors.whatsapp && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.whatsapp}
                </p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="your.email@example.com"
                  className={errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}
                />
                {errors.email && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.email}
                </p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="licenseNumber">Driver License Number *</Label>
                <Input
                  id="licenseNumber"
                  value={formData.licenseNumber}
                  onChange={(e) => handleInputChange('licenseNumber', e.target.value)}
                  placeholder="Enter your license number"
                  className={errors.licenseNumber ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}
                />
                {errors.licenseNumber && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.licenseNumber}
                </p>}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Car className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Vehicle Information</h3>
                <p className="text-sm text-gray-600">Tell us about your vehicle</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="vehicleBrand">Vehicle Brand & Model *</Label>
                <Input
                  id="vehicleBrand"
                  value={formData.vehicleBrand}
                  onChange={(e) => handleInputChange('vehicleBrand', e.target.value)}
                  placeholder="e.g., Toyota Corolla"
                  className={errors.vehicleBrand ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}
                />
                {errors.vehicleBrand && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.vehicleBrand}
                </p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="licensePlate">License Plate *</Label>
                <Input
                  id="licensePlate"
                  value={formData.licensePlate}
                  onChange={(e) => handleInputChange('licensePlate', e.target.value)}
                  placeholder="e.g., KK 1234 AB"
                  className={errors.licensePlate ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}
                />
                {errors.licensePlate && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.licensePlate}
                </p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="seats">Number of Seats *</Label>
                <Select value={formData.seats} onValueChange={(value) => handleInputChange('seats', value)}>
                  <SelectTrigger className={errors.seats ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}>
                    <SelectValue placeholder="Select number of seats" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="4">4 Seats</SelectItem>
                    <SelectItem value="5">5 Seats</SelectItem>
                    <SelectItem value="6">6 Seats</SelectItem>
                    <SelectItem value="7">7 Seats</SelectItem>
                    <SelectItem value="8">8+ Seats</SelectItem>
                  </SelectContent>
                </Select>
                {errors.seats && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.seats}
                </p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="hasAC">Air Conditioning</Label>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="hasAC"
                    checked={formData.hasAC}
                    onCheckedChange={(checked) => handleInputChange('hasAC', checked)}
                  />
                  <Label htmlFor="hasAC">Vehicle has air conditioning</Label>
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Briefcase className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Experience & Services</h3>
                <p className="text-sm text-gray-600">Your experience and service preferences</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="experience">Years of Experience *</Label>
                <Select value={formData.experience} onValueChange={(value) => handleInputChange('experience', value)}>
                  <SelectTrigger className={errors.experience ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}>
                    <SelectValue placeholder="Select years of experience" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0-1">0-1 years</SelectItem>
                    <SelectItem value="1-3">1-3 years</SelectItem>
                    <SelectItem value="3-5">3-5 years</SelectItem>
                    <SelectItem value="5-10">5-10 years</SelectItem>
                    <SelectItem value="10+">10+ years</SelectItem>
                  </SelectContent>
                </Select>
                {errors.experience && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.experience}
                </p>}
              </div>

              <div className="space-y-2">
                <Label>Languages Spoken *</Label>
                <div className="space-y-2">
                  {['English', 'Turkish', 'Arabic', 'Russian', 'German', 'French'].map((language) => (
                    <div key={language} className="flex items-center space-x-2">
                      <Checkbox
                        id={language}
                        checked={formData.languages.includes(language)}
                        onCheckedChange={(checked) => handleLanguageChange(language, checked as boolean)}
                      />
                      <Label htmlFor={language}>{language}</Label>
                    </div>
                  ))}
                </div>
                {errors.languages && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.languages}
                </p>}
              </div>

              <div className="space-y-2">
                <Label>Airport Transfer Services</Label>
                <RadioGroup value={formData.airportTransfers ? 'yes' : 'no'} onValueChange={handleAirportTransfersChange}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="airport-yes" />
                    <Label htmlFor="airport-yes">Yes, I provide airport transfers</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="airport-no" />
                    <Label htmlFor="airport-no">No, city transfers only</Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Availability</h3>
                <p className="text-sm text-gray-600">When are you available to work?</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="operationStartTime">Start Time *</Label>
                <Input
                  id="operationStartTime"
                  type="time"
                  value={formData.operationStartTime}
                  onChange={(e) => handleInputChange('operationStartTime', e.target.value)}
                  className={errors.operationStartTime ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}
                />
                {errors.operationStartTime && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.operationStartTime}
                </p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="operationEndTime">End Time *</Label>
                <Input
                  id="operationEndTime"
                  type="time"
                  value={formData.operationEndTime}
                  onChange={(e) => handleInputChange('operationEndTime', e.target.value)}
                  className={errors.operationEndTime ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}
                />
                {errors.operationEndTime && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.operationEndTime}
                </p>}
              </div>

              <div className="md:col-span-2 space-y-2">
                <Label>Available Days *</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { key: 'monday', label: 'Monday' },
                    { key: 'tuesday', label: 'Tuesday' },
                    { key: 'wednesday', label: 'Wednesday' },
                    { key: 'thursday', label: 'Thursday' },
                    { key: 'friday', label: 'Friday' },
                    { key: 'saturday', label: 'Saturday' },
                    { key: 'sunday', label: 'Sunday' }
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center space-x-2">
                      <Checkbox
                        id={key}
                        checked={formData.availableDays[key as keyof typeof formData.availableDays]}
                        onCheckedChange={(checked) => handleDayChange(key, checked as boolean)}
                      />
                      <Label htmlFor={key}>{label}</Label>
                    </div>
                  ))}
                </div>
                {errors.availableDays && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.availableDays}
                </p>}
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <FileCheck className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Documents & Terms</h3>
                <p className="text-sm text-gray-600">Upload required documents and accept terms</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="licenseFile">Driver License *</Label>
                <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                  errors.licenseFile ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-blue-500'
                }`}>
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <input
                    id="licenseFile"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleFileChange('licenseFile', e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <label htmlFor="licenseFile" className="cursor-pointer">
                    <p className="text-sm text-gray-600 mb-2">Click to upload driver license</p>
                    <p className="text-xs text-gray-500">JPEG, PNG, or PDF (max 5MB)</p>
                  </label>
                  {formData.licenseFile && (
                    <div className="mt-2 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-green-600">{formData.licenseFile.name}</span>
                      <button
                        type="button"
                        onClick={() => handleFileChange('licenseFile', null)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                  {uploadProgress.licenseFile > 0 && uploadProgress.licenseFile < 100 && (
                    <Progress value={uploadProgress.licenseFile} className="mt-2" />
                  )}
                </div>
                {errors.licenseFile && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.licenseFile}
                </p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="idFile">ID Document *</Label>
                <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                  errors.idFile ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-blue-500'
                }`}>
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <input
                    id="idFile"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleFileChange('idFile', e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <label htmlFor="idFile" className="cursor-pointer">
                    <p className="text-sm text-gray-600 mb-2">Click to upload ID document</p>
                    <p className="text-xs text-gray-500">JPEG, PNG, or PDF (max 5MB)</p>
                  </label>
                  {formData.idFile && (
                    <div className="mt-2 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-green-600">{formData.idFile.name}</span>
                      <button
                        type="button"
                        onClick={() => handleFileChange('idFile', null)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                  {uploadProgress.idFile > 0 && uploadProgress.idFile < 100 && (
                    <Progress value={uploadProgress.idFile} className="mt-2" />
                  )}
                </div>
                {errors.idFile && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.idFile}
                </p>}
              </div>

              <div className="md:col-span-2 space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="acceptTerms"
                    checked={formData.acceptTerms}
                    onCheckedChange={(checked) => handleInputChange('acceptTerms', checked)}
                  />
                  <Label htmlFor="acceptTerms" className="text-sm">
                    I accept the terms and conditions and privacy policy
                  </Label>
                </div>
                {errors.acceptTerms && <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.acceptTerms}
                </p>}
              </div>
            </div>
          </div>
        );

      default:
        return <div>Step content not found</div>;
    }
  };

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

      {/* Error Alert - Prominent Display */}
      {showErrorAlert && (
        <Alert className="mb-6 border-red-200 bg-red-50">
          <AlertOctagon className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800 font-medium">
            {errorAlertMessage}
          </AlertDescription>
        </Alert>
      )}

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {getStepIcon(currentStep)}
            {getStepTitle(currentStep)}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {renderStepContent()}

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