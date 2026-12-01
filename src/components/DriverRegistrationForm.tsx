import React, { useState, useCallback, useEffect, useRef } from 'react';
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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Upload, User, Car, MapPin, Clock, FileText, AlertTriangle, Loader2, X, CheckCircle, AlertCircle, ArrowLeft, ArrowRight, Globe, Save, Wifi, WifiOff, FileText as FileTextIcon, Shield, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';
import { registerDriver, DriverRegistrationData } from '@/services/driverService';
import { logger } from '@/lib/logger';

// Debounce utility for auto-save
const debounce = (func: Function, wait: number) => {
  let timeout: NodeJS.Timeout;
  return (...args: any[]) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(null, args), wait);
  };
};

const DriverRegistrationForm = () => {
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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isValidating, setIsValidating] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [submissionProgress, setSubmissionProgress] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'saving' | 'error' | null>(null);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [hasReadTerms, setHasReadTerms] = useState(false);
  const [termsScrollPosition, setTermsScrollPosition] = useState(0);
  const totalSteps = 5;
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout>();

  // Auto-save functionality
  const saveToLocalStorage = useCallback(
    debounce((data: DriverRegistrationData) => {
      try {
        localStorage.setItem('driver_registration_draft', JSON.stringify(data));
        setAutoSaveStatus('saved');
        setLastSaved(new Date());
        logger.info('Form data auto-saved to localStorage');
      } catch (error) {
        setAutoSaveStatus('error');
        logger.error('Failed to auto-save form data', { error });
      }
    }, 1000),
    []
  );

  // Load saved data on component mount
  useEffect(() => {
    const savedData = localStorage.getItem('driver_registration_draft');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        setFormData(parsedData);
        logger.info('Loaded saved form data from localStorage');
      } catch (error) {
        logger.error('Failed to load saved form data', { error });
      }
    }
  }, []);

  // Auto-save on form data changes
  useEffect(() => {
    if (Object.keys(formData).length > 0) {
      setAutoSaveStatus('saving');
      saveToLocalStorage(formData);
    }
  }, [formData, saveToLocalStorage]);

  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Real-time validation
  const validateField = async (field: string, value: any): Promise<string> => {
    setIsValidating(true);
    
    // Simulate async validation
    await new Promise(resolve => setTimeout(resolve, 300));
    
    let error = '';
    
    switch (field) {
      case 'fullName':
        if (!value || value.trim().length < 2) {
          error = 'Name must be at least 2 characters';
        } else if (value.trim().length > 50) {
          error = 'Name must be less than 50 characters';
        }
        break;
      case 'whatsapp':
        if (!value) {
          error = 'WhatsApp number is required';
        } else if (!/^\+?[\d\s\-\(\)]+$/.test(value)) {
          error = 'Please enter a valid phone number';
        }
        break;
      case 'email':
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = 'Please enter a valid email address';
        }
        break;
      case 'licenseNumber':
        if (!value) {
          error = 'License number is required';
        } else if (value.length < 5) {
          error = 'License number must be at least 5 characters';
        }
        break;
      case 'vehicleBrand':
        if (!value) {
          error = 'Vehicle brand is required';
        }
        break;
      case 'licensePlate':
        if (!value) {
          error = 'License plate is required';
        } else if (!/^[A-Z0-9\s\-]+$/i.test(value)) {
          error = 'Please enter a valid license plate';
        }
        break;
      case 'seats':
        if (!value) {
          error = 'Number of seats is required';
        } else if (isNaN(Number(value)) || Number(value) < 2 || Number(value) > 20) {
          error = 'Please enter a valid number of seats (2-20)';
        }
        break;
    }
    
    setIsValidating(false);
    return error;
  };

  const handleInputChange = async (field: keyof DriverRegistrationData, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear existing error
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    if (fieldErrors[field]) {
      setFieldErrors(prev => ({ ...prev, [field]: '' }));
    }
    
    // Real-time validation for text fields
    if (typeof value === 'string' && ['fullName', 'whatsapp', 'email', 'licenseNumber', 'vehicleBrand', 'licensePlate', 'seats'].includes(field)) {
      const error = await validateField(field, value);
      if (error) {
        setFieldErrors(prev => ({ ...prev, [field]: error }));
      }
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
    }
    
    setFormData(prev => ({ 
      ...prev, 
      [type]: file || undefined 
    }));
    
    // Clear error for this field
    setErrors(prev => ({ ...prev, [type]: '' }));
  };

  // Enhanced progress calculation
  const calculateProgress = (): number => {
    const requiredFields = [
      'fullName', 'whatsapp', 'licenseNumber', 'vehicleBrand', 
      'licensePlate', 'seats', 'operationStartTime', 'operationEndTime'
    ];
    
    const completedFields = requiredFields.filter(field => {
      const value = formData[field as keyof DriverRegistrationData];
      if (typeof value === 'string') {
        return value.trim() !== '';
      }
      if (typeof value === 'boolean') {
        return value === true;
      }
      if (typeof value === 'number') {
        return value > 0;
      }
      return !!value;
    }).length;
    
    const daysSelected = Object.values(formData.availableDays).filter(day => day).length;
    const filesUploaded = (formData.licenseFile ? 1 : 0) + (formData.idFile ? 1 : 0);
    
    const totalProgress = (completedFields / requiredFields.length) * 0.6 + 
                         (daysSelected / 7) * 0.2 + 
                         (filesUploaded / 2) * 0.2;
    
    return Math.round(totalProgress * 100);
  };

  const progress = calculateProgress();

  // Terms and Conditions content
  const termsAndConditions = {
    title: t('terms_title'),
    sections: [
      {
        title: t('terms_eligibility_title'),
        content: t('terms_eligibility_content')
      },
      {
        title: t('terms_vehicle_title'),
        content: t('terms_vehicle_content')
      },
      {
        title: t('terms_service_title'),
        content: t('terms_service_content')
      },
      {
        title: t('terms_earnings_title'),
        content: t('terms_earnings_content')
      },
      {
        title: t('terms_safety_title'),
        content: t('terms_safety_content')
      },
      {
        title: t('terms_termination_title'),
        content: t('terms_termination_content')
      },
      {
        title: t('terms_privacy_title'),
        content: t('terms_privacy_content')
      }
    ]
  };

  // Enhanced progress indicator component
  const renderProgressIndicator = () => {
    const steps = [
      { icon: '👤', label: t('basic_info'), step: 1 },
      { icon: '📄', label: t('driver_info'), step: 2 },
      { icon: '🚗', label: t('vehicle_info'), step: 3 },
      { icon: '⚙️', label: t('service_details'), step: 4 },
      { icon: '🆔', label: t('id_terms'), step: 5 }
    ];

    return (
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">{t('registration_progress')}</h3>
          <div className="text-sm font-medium text-primary">
            {Math.round((currentStep / totalSteps) * 100)}% {t('complete')}
          </div>
        </div>
        
        <div className="relative px-4">
          {/* Progress Line */}
          <div className="absolute top-6 left-8 right-8 h-0.5 bg-gray-200"></div>
          
          {/* Steps */}
          <div className="relative flex justify-between items-start">
            {steps.map((step, index) => {
              const isActive = currentStep === step.step;
              const isCompleted = currentStep > step.step;
              const isFuture = currentStep < step.step;
              
              return (
                <div key={step.step} className="flex flex-col items-center relative z-10 flex-1">
                  {/* Step Circle */}
                  <div className={`
                    w-12 h-12 rounded-full flex items-center justify-center text-lg font-medium mb-3 transition-all duration-300
                    ${isActive 
                      ? 'bg-primary text-white shadow-lg' 
                      : isCompleted 
                        ? 'bg-green-500 text-white' 
                        : 'bg-gray-200 text-gray-500'
                    }
                  `}>
                    {isCompleted ? '✓' : step.icon}
                  </div>
                  
                  {/* Step Label */}
                  <div className="text-center w-[80px]">
                    <div className={`
                      text-xs font-medium mb-1 leading-tight h-8 flex items-center justify-center
                      ${isActive ? 'text-primary' : isCompleted ? 'text-green-600' : 'text-gray-500'}
                    `}>
                      {step.label}
                    </div>
                    <div className="text-xs text-gray-400">
                      {t('step')} {step.step}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Mobile-optimized step indicator
  const renderMobileStepIndicator = () => {
    const steps = [
      { icon: '👤', label: t('basic_info'), step: 1 },
      { icon: '📄', label: t('driver_info'), step: 2 },
      { icon: '🚗', label: t('vehicle_info'), step: 3 },
      { icon: '⚙️', label: t('service_details'), step: 4 },
      { icon: '🆔', label: t('id_terms'), step: 5 }
    ];

    return (
      <div className="mb-6 sm:hidden">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">{t('step')} {currentStep} {t('of')} {totalSteps}</h2>
          <div className="text-sm font-medium text-primary">
            {Math.round((currentStep / totalSteps) * 100)}% {t('complete')}
          </div>
        </div>
        
        {/* Scrollable container for mobile */}
        <div className="overflow-x-auto">
          <div className="flex items-center justify-between min-w-max px-4 py-2">
            {steps.map((step, index) => {
              const isActive = currentStep === step.step;
              const isCompleted = currentStep > step.step;
              const isFuture = currentStep < step.step;
              
              return (
                <div key={step.step} className="flex flex-col items-center flex-shrink-0 min-w-[60px]">
                  {/* Step Circle */}
                  <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center text-base font-medium mb-2 transition-all duration-300
                    ${isActive 
                      ? 'bg-primary text-white shadow-md' 
                      : isCompleted 
                        ? 'bg-green-500 text-white' 
                        : 'bg-gray-200 text-gray-500'
                    }
                  `}>
                    {isCompleted ? '✓' : step.icon}
                  </div>
                  
                  {/* Step Label */}
                  <div className="text-center w-[60px]">
                    <div className={`
                      text-xs font-medium leading-tight h-6 flex items-center justify-center
                      ${isActive ? 'text-primary' : isCompleted ? 'text-green-600' : 'text-gray-500'}
                    `}>
                      {step.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Terms and Conditions Modal
  const renderTermsModal = () => (
    <Dialog open={showTermsModal} onOpenChange={setShowTermsModal}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            {termsAndConditions.title}
          </DialogTitle>
          <DialogDescription>
            {t('terms_description')}
          </DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="h-[50vh] pr-4">
          <div className="space-y-6">
            {termsAndConditions.sections.map((section, index) => (
              <div key={index} className="space-y-2">
                <h3 className="font-semibold text-lg text-primary">{section.title}</h3>
                <p className="text-sm text-gray-700 leading-relaxed">{section.content}</p>
              </div>
            ))}
          </div>
        </ScrollArea>
        
        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Checkbox
              id="readTerms"
              checked={hasReadTerms}
              onCheckedChange={(checked) => setHasReadTerms(checked as boolean)}
            />
            <Label htmlFor="readTerms" className="text-sm">
              {t('i_have_read_terms')}
            </Label>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={() => setShowTermsModal(false)}
              className="flex-1 sm:flex-none"
            >
              {t('close_terms')}
            </Button>
            <Button
              onClick={() => {
                if (hasReadTerms) {
                  handleInputChange('acceptTerms', true);
                  setShowTermsModal(false);
                  toast.success('Terms and conditions accepted');
                } else {
                  toast.error('Please read and accept the terms first');
                }
              }}
              disabled={!hasReadTerms}
              className="flex-1 sm:flex-none"
            >
              {t('accept_terms_button')}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  // Validation functions
  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1: // Personal Information
        if (!formData.fullName.trim()) {
          newErrors.fullName = 'Full name is required';
        }
        if (!formData.whatsapp.trim()) {
          newErrors.whatsapp = 'WhatsApp number is required';
        } else if (!/^\+?[\d\s\-()]+$/.test(formData.whatsapp)) {
          newErrors.whatsapp = 'Please enter a valid phone number';
        }
        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          newErrors.email = 'Please enter a valid email address';
        }
        break;

      case 2: // Driver Information
        if (!formData.licenseNumber.trim()) {
          newErrors.licenseNumber = 'License number is required';
        }
        if (!formData.experience) {
          newErrors.experience = 'Please select your experience level';
        }
        if (!formData.licenseFile) {
          newErrors.licenseFile = 'License file is required';
        }
        break;

      case 3: // Vehicle Information
        if (!formData.vehicleBrand.trim()) {
          newErrors.vehicleBrand = 'Vehicle brand is required';
        }
        if (!formData.licensePlate.trim()) {
          newErrors.licensePlate = 'License plate is required';
        }
        if (!formData.seats || parseInt(formData.seats) < 1 || parseInt(formData.seats) > 8) {
          newErrors.seats = 'Please enter a valid number of seats (1-8)';
        }
        break;

      case 4: { // Languages, Services & Availability
        if (formData.languages.length === 0) {
          newErrors.languages = 'Please select at least one language';
        }
        
        const hasSelectedDay = Object.values(formData.availableDays).some(day => day);
        if (!hasSelectedDay) {
          newErrors.availableDays = 'Please select at least one available day';
        }
        
        if (!formData.operationStartTime || !formData.operationEndTime) {
          newErrors.operationTime = 'Please specify your operation hours';
        }
        break;
      }

      case 5: // Documents & Terms
        if (!formData.idFile) {
          newErrors.idFile = 'ID file is required';
        }
        if (!formData.acceptTerms) {
          newErrors.acceptTerms = 'You must accept the terms and conditions';
        }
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
    setCurrentStep(1);
    setErrors({});
    setIsSuccess(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all steps before submission
    let allValid = true;
    for (let step = 1; step <= totalSteps; step++) {
      if (!validateStep(step)) {
        allValid = false;
        setCurrentStep(step);
        break;
      }
    }
    
    if (!allValid) {
      toast.error('Please fix the errors before submitting');
      return;
    }
    
    setIsSubmitting(true);
    setSubmissionProgress(0);
    setErrors({});
    
    try {
      logger.info('Starting driver registration process', { 
        fullName: formData.fullName,
        licenseNumber: formData.licenseNumber,
        licensePlate: formData.licensePlate
      });
      
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setSubmissionProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);
      
      const result = await registerDriver(formData);
      
      clearInterval(progressInterval);
      setSubmissionProgress(100);
      
      if (result.success) {
        toast.success(t('driver_registration_success'));
        logger.info('Driver registration successful', { 
          driverId: result.driverId,
          vehicleId: result.vehicleId 
        });
        
        // Show success view instead of resetting form
        setIsSuccess(true);
      } else {
        // Handle specific error types
        if (result.error?.includes('license number') || result.error?.includes('license_number')) {
          setErrors({ licenseNumber: 'This license number is already registered. Please use a different license.' });
          setCurrentStep(2);
          toast.error('License number already exists. Please check your information.');
        } else if (result.error?.includes('license plate') || result.error?.includes('license_plate')) {
          setErrors({ licensePlate: 'This license plate is already registered. Please use a different vehicle.' });
          setCurrentStep(3);
          toast.error('License plate already exists. Please check your vehicle information.');
        } else if (result.error?.includes('phone') || result.error?.includes('whatsapp')) {
          setErrors({ whatsapp: 'This phone number is already registered. Please use a different number.' });
          setCurrentStep(1);
          toast.error('Phone number already exists. Please check your contact information.');
        } else {
          toast.error(result.error || 'Registration failed. Please try again.');
        }
        logger.error('Driver registration failed', { error: result.error });
      }
    } catch (error) {
      logger.error('Driver registration error', { error });
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSubmissionProgress(0), 1000);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <User className="h-5 w-5 text-primary" />
              <h3 className="text-xl font-semibold">{t('personal_info')}</h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">{t('full_name_required')}</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  placeholder={t('your_full_name')}
                  className={`h-12 sm:h-10 text-base ${errors.fullName || fieldErrors.fullName ? 'border-red-500' : ''} ${isValidating ? 'animate-pulse' : ''}`}
                />
                {(errors.fullName || fieldErrors.fullName) && (
                  <p className="text-red-500 text-sm flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.fullName || fieldErrors.fullName}
                  </p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="whatsapp">{t('whatsapp_number_required')}</Label>
                <Input
                  id="whatsapp"
                  type="tel"
                  value={formData.whatsapp}
                  onChange={(e) => handleInputChange('whatsapp', e.target.value)}
                  placeholder={t('whatsapp_placeholder')}
                  className={`h-12 sm:h-10 text-base ${errors.whatsapp || fieldErrors.whatsapp ? 'border-red-500' : ''} ${isValidating ? 'animate-pulse' : ''}`}
                />
                {(errors.whatsapp || fieldErrors.whatsapp) && (
                  <p className="text-red-500 text-sm flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.whatsapp || fieldErrors.whatsapp}
                  </p>
                )}
              </div>
              
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="email">{t('email_optional')}</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder={t('your_email')}
                  className={errors.email ? 'border-red-500' : ''}
                />
                {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="h-5 w-5 text-primary" />
              <h3 className="text-xl font-semibold">{t('driver_info')}</h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="licenseNumber">{t('license_number')}</Label>
                <Input
                  id="licenseNumber"
                  value={formData.licenseNumber}
                  onChange={(e) => handleInputChange('licenseNumber', e.target.value)}
                  placeholder={t('license_placeholder')}
                  className={errors.licenseNumber ? 'border-red-500' : ''}
                />
                {errors.licenseNumber && <p className="text-red-500 text-sm">{errors.licenseNumber}</p>}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="experience">{t('years_experience')}</Label>
                <Select onValueChange={(value) => handleInputChange('experience', value)}>
                  <SelectTrigger className={errors.experience ? 'border-red-500' : ''}>
                    <SelectValue placeholder={t('select_experience')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0-1">{t('0_1_years')}</SelectItem>
                    <SelectItem value="1-3">{t('1_3_years')}</SelectItem>
                    <SelectItem value="3-5">{t('3_5_years')}</SelectItem>
                    <SelectItem value="5-10">{t('5_10_years')}</SelectItem>
                    <SelectItem value="10+">{t('10_plus_years')}</SelectItem>
                  </SelectContent>
                </Select>
                {errors.experience && <p className="text-red-500 text-sm">{errors.experience}</p>}
              </div>
              
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="licenseUpload">{t('license_upload')}</Label>
                <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors hover:border-primary ${errors.licenseFile ? 'border-red-500' : 'border-muted-foreground/25'}`}>
                  <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <Input
                    id="licenseUpload"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleFileChange('licenseFile', e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <Label htmlFor="licenseUpload" className="cursor-pointer text-primary hover:underline block">
                    {formData.licenseFile ? (
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle className="h-4 w-4" />
                        <span className="truncate">{formData.licenseFile.name}</span>
                        <span className="text-xs text-gray-500">({(formData.licenseFile.size / 1024 / 1024).toFixed(1)}MB)</span>
                      </div>
                    ) : (
                      <div>
                        <p className="text-base font-medium">{t('click_upload_license')}</p>
                        <p className="text-sm text-muted-foreground mt-1">{t('file_format')}</p>
                        <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600">
                          <p>📱 {t('tap_upload_mobile')}</p>
                          <p>💻 {t('drag_drop_desktop')}</p>
                        </div>
                      </div>
                    )}
                  </Label>
                </div>
                {errors.licenseFile && (
                  <p className="text-red-500 text-sm flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.licenseFile}
                  </p>
                )}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <Car className="h-5 w-5 text-primary" />
              <h3 className="text-xl font-semibold">{t('vehicle_info')}</h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="vehicleBrand">{t('vehicle_brand')}</Label>
                <Input
                  id="vehicleBrand"
                  value={formData.vehicleBrand}
                  onChange={(e) => handleInputChange('vehicleBrand', e.target.value)}
                  placeholder={t('vehicle_placeholder')}
                  className={errors.vehicleBrand ? 'border-red-500' : ''}
                />
                {errors.vehicleBrand && <p className="text-red-500 text-sm">{errors.vehicleBrand}</p>}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="licensePlate">{t('license_plate')}</Label>
                <Input
                  id="licensePlate"
                  value={formData.licensePlate}
                  onChange={(e) => handleInputChange('licensePlate', e.target.value)}
                  placeholder={t('plate_placeholder')}
                  className={errors.licensePlate ? 'border-red-500' : ''}
                />
                {errors.licensePlate && <p className="text-red-500 text-sm">{errors.licensePlate}</p>}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="seats">{t('number_seats')}</Label>
                <Input
                  id="seats"
                  type="number"
                  min="1"
                  max="8"
                  value={formData.seats}
                  onChange={(e) => handleInputChange('seats', e.target.value)}
                  placeholder={t('seats_placeholder')}
                  className={errors.seats ? 'border-red-500' : ''}
                />
                {errors.seats && <p className="text-red-500 text-sm">{errors.seats}</p>}
              </div>
              
              <div className="flex items-center space-x-2 mt-8">
                <Switch
                  id="ac"
                  checked={formData.hasAC}
                  onCheckedChange={(checked) => handleInputChange('hasAC', checked)}
                />
                <Label htmlFor="ac">{t('air_conditioning')}</Label>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            {/* Languages Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Globe className="h-5 w-5 text-primary" />
                <h3 className="text-xl font-semibold">{t('languages_spoken')}</h3>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { key: 'en', label: 'English' },
                  { key: 'tr', label: 'Turkish' },
                  { key: 'gr', label: 'Greek' },
                  { key: 'de', label: 'German' },
                  { key: 'ru', label: 'Russian' }
                ].map(({ key, label }) => (
                  <div key={key} className="flex items-center space-x-2">
                    <Checkbox
                      id={`lang-${key}`}
                      checked={formData.languages.includes(key)}
                      onCheckedChange={(checked) => handleLanguageChange(key, checked as boolean)}
                    />
                    <Label htmlFor={`lang-${key}`}>{label}</Label>
                  </div>
                ))}
              </div>
              {errors.languages && <p className="text-red-500 text-sm">{errors.languages}</p>}
            </div>

            {/* Airport Transfers Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Car className="h-5 w-5 text-primary" />
                <h3 className="text-xl font-semibold">{t('airport_transfers')}</h3>
              </div>
              
              <RadioGroup 
                value={formData.airportTransfers ? 'yes' : 'no'} 
                onValueChange={handleAirportTransfersChange}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="airport-yes" />
                  <Label htmlFor="airport-yes">{t('airport_transfers_yes')}</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="airport-no" />
                  <Label htmlFor="airport-no">{t('airport_transfers_no')}</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Operation Hours Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="h-5 w-5 text-primary" />
                <h3 className="text-xl font-semibold">{t('operation_hours')}</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startTime">{t('start_time')}</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={formData.operationStartTime}
                    onChange={(e) => handleInputChange('operationStartTime', e.target.value)}
                    className={errors.operationTime ? 'border-red-500' : ''}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="endTime">{t('end_time')}</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={formData.operationEndTime}
                    onChange={(e) => handleInputChange('operationEndTime', e.target.value)}
                    className={errors.operationTime ? 'border-red-500' : ''}
                  />
                </div>
              </div>
              {errors.operationTime && <p className="text-red-500 text-sm">{errors.operationTime}</p>}
            </div>

            {/* Available Days Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="h-5 w-5 text-primary" />
                <h3 className="text-xl font-semibold">{t('available_days')}</h3>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { key: 'monday', label: t('monday') },
                  { key: 'tuesday', label: t('tuesday') },
                  { key: 'wednesday', label: t('wednesday') },
                  { key: 'thursday', label: t('thursday') },
                  { key: 'friday', label: t('friday') },
                  { key: 'saturday', label: t('saturday') },
                  { key: 'sunday', label: t('sunday') }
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
              {errors.availableDays && <p className="text-red-500 text-sm mt-2">{errors.availableDays}</p>}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="idUpload">{t('id_upload')}</Label>
              <div className={`border-2 border-dashed rounded-lg p-6 text-center ${errors.idFile ? 'border-red-500' : 'border-muted-foreground/25'}`}>
                <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <Input
                  id="idUpload"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileChange('idFile', e.target.files?.[0] || null)}
                  className="hidden"
                />
                <Label htmlFor="idUpload" className="cursor-pointer text-primary hover:underline">
                  {formData.idFile ? formData.idFile.name : t('click_upload_id')}
                </Label>
                <p className="text-sm text-muted-foreground mt-1">{t('file_format')}</p>
              </div>
              {errors.idFile && <p className="text-red-500 text-sm">{errors.idFile}</p>}
            </div>

            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-medium text-foreground mb-2">{t('important_certification')}</p>
                  <p>{t('certification_text')}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  <span className="font-medium">{t('terms_and_conditions')}</span>
                </div>
                {formData.acceptTerms && (
                  <Badge variant="default" className="bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    {t('terms_accepted')}
                  </Badge>
                )}
              </div>
              
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <FileTextIcon className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-700 mb-3">
                      {t('terms_agreement_text')}
                    </p>
                    
                                         {formData.acceptTerms ? (
                                             <div className="flex items-center gap-2 text-green-700">
                        <CheckCircle className="h-4 w-4" />
                        <span className="text-sm font-medium">{t('terms_accepted_date').replace('{date}', new Date().toLocaleDateString())}</span>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowTermsModal(true)}
                        className="flex items-center gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        {t('read_accept_terms')}
                      </Button>
                    )}
                   </div>
                 </div>
               </div>
              
              {errors.acceptTerms && (
                <p className="text-red-500 text-sm flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.acceptTerms}
                </p>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="py-4 sm:py-8 px-0 sm:px-4 relative">

      
      {/* Terms and Conditions Modal */}
      {renderTermsModal()}
      
      {/* Progress Loading Overlay - Mobile Optimized */}
      {isSubmitting && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 sm:p-8 max-w-md w-full mx-4 text-center">
            <div className="mb-4">
              <Loader2 className="h-10 w-10 sm:h-12 sm:w-12 animate-spin text-primary mx-auto mb-4" />
              <h3 className="text-base sm:text-lg font-semibold mb-2">{t('submitting_application')}</h3>
              <p className="text-sm sm:text-base text-muted-foreground mb-4">{t('please_wait')}</p>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
              <div 
                className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${submissionProgress}%` }}
              />
            </div>
            
            <div className="text-xs sm:text-sm text-muted-foreground">
              {submissionProgress < 30 && t('validating_info')}
              {submissionProgress >= 30 && submissionProgress < 60 && t('uploading_docs')}
              {submissionProgress >= 60 && submissionProgress < 90 && t('creating_profile')}
              {submissionProgress >= 90 && t('finalizing')}
            </div>
          </div>
        </div>
      )}
      
      <div className="w-full sm:container sm:mx-auto sm:max-w-4xl">
        <div className="text-center mb-6 sm:mb-8 px-2 sm:px-0">
          <h2 className="text-lg sm:text-3xl md:text-4xl font-bold text-gray-800 mb-3 sm:mb-4">
            {t('complete_application')}
          </h2>
          <p className="text-sm sm:text-lg text-gray-600 max-w-2xl mx-auto px-2">
            {t('fill_form_description')}
          </p>
        </div>
        {isSuccess ? (
          <Card className="shadow-2xl border-0 bg-white/95 backdrop-blur-sm mx-2 sm:mx-0">
            <CardHeader className="text-center p-4 sm:p-6">
              <div className="flex justify-center mb-3 sm:mb-4">
                <div className="bg-green-100 p-3 sm:p-4 rounded-full">
                  <CheckCircle className="h-10 w-10 sm:h-12 sm:w-12 text-green-600" />
                </div>
              </div>
              <CardTitle className="text-2xl sm:text-3xl font-bold text-green-600">
                {t('application_submitted')}
              </CardTitle>
              <p className="text-sm sm:text-base text-muted-foreground mt-2">
                {t('thank_you_interest')}
              </p>
            </CardHeader>
            
            <CardContent className="text-center space-y-4 sm:space-y-6 p-4 sm:p-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 sm:p-6">
                <div className="flex items-center justify-center mb-3 sm:mb-4">
                  <div className="bg-blue-100 p-2 sm:p-3 rounded-full">
                    <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                  </div>
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-blue-800 mb-2">
                  {t('verification_review')}
                </h3>
                <p className="text-sm sm:text-base text-blue-700">
                  {t('review_message')}
                </p>
              </div>
              
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 sm:p-6">
                <h4 className="text-base sm:text-lg font-semibold text-gray-800 mb-3">{t('what_happens_next')}</h4>
                <ul className="text-left text-sm sm:text-base text-gray-600 space-y-2">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span>{t('review_application')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span>{t('contact_whatsapp')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span>{t('access_portal')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span>{t('start_booking')}</span>
                  </li>
                </ul>
              </div>
              
              <div className="flex justify-center pt-4">
                <Button
                  onClick={resetForm}
                  size="default"
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                >
                  {t('submit_another')}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-2xl border-0 bg-white/95 backdrop-blur-sm mx-2 sm:mx-0">
            <CardHeader className="text-center p-2 sm:p-6">
              <div className="flex justify-center mb-4 sm:mb-6">
                <div className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-56 lg:h-56">
                  <img 
                    src="/city-driver-animation.gif" 
                    alt="Driver illustration"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
              <CardTitle className="text-xl sm:text-3xl font-bold text-primary">
                {t('driver_registration')}
              </CardTitle>
              <p className="text-sm sm:text-base text-muted-foreground mt-2">
                {t('join_team')}
              </p>
              
              {/* Enhanced Progress Indicators */}
              <div className="mt-4 sm:mt-6">
                {/* Desktop Progress Indicator */}
                <div className="hidden sm:block">
                  {renderProgressIndicator()}
                </div>
                
                {/* Mobile Progress Indicator */}
                {renderMobileStepIndicator()}
              </div>
            </CardHeader>
            
            <CardContent className="p-2 sm:p-6">

              
              <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
                {renderStep()}

                {/* Navigation Buttons - Mobile Optimized */}
                <div className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-0 pt-6 border-t border-gray-200">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    disabled={currentStep === 1}
                    size="default"
                    className="flex items-center justify-center gap-2 min-w-[100px] h-10 px-4 order-2 sm:order-1"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">{t('previous')}</span>
                    <span className="sm:hidden">{t('back')}</span>
                  </Button>

                  {currentStep < totalSteps ? (
                    <Button
                      type="button"
                      onClick={nextStep}
                      size="default"
                      className="flex items-center justify-center gap-2 min-w-[100px] h-10 px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 order-1 sm:order-2"
                    >
                      <span className="hidden sm:inline">{t('next')}</span>
                      <span className="sm:hidden">{t('continue')}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button 
                      type="submit" 
                      size="default"
                      disabled={!formData.acceptTerms || isSubmitting}
                      className="flex items-center justify-center gap-2 min-w-[140px] h-10 px-6 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed order-1 sm:order-2"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="hidden sm:inline">{t('submitting')}</span>
                          <span className="sm:hidden">{t('submitting_short')}</span>
                        </>
                      ) : (
                        <>
                          <span className="hidden sm:inline">{t('submit_application')}</span>
                          <span className="sm:hidden">{t('submit')}</span>
                          <CheckCircle className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default DriverRegistrationForm;