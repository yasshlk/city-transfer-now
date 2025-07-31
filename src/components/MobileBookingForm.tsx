import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { 
  CalendarIcon, 
  Car, 
  Plane, 
  MapPin, 
  Clock, 
  Users, 
  CreditCard, 
  User, 
  Flag, 
  Loader2, 
  Mail,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BookingFormData } from '@/types/booking';
import { getAvailableLocations, getPrice } from '@/services/pricingService';
import { createBooking } from '@/services/bookingService';
import { updatePaymentWithStripeSession } from '@/services/paymentService';
import { toast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { convertPrice, formatPrice } from '@/utils/currency';
import { redirectToSecureCheckout } from '@/lib/secureStripe';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { logger } from '@/lib/logger';
import { BookingFormSkeleton, PriceDisplaySkeleton } from '@/components/ui/loading-skeletons';

interface MobileBookingFormProps {
  onStepChange?: (step: number) => void;
  onComplete?: (bookingData: any) => void;
}

export default function MobileBookingForm({ onStepChange, onComplete }: MobileBookingFormProps) {
  const { t, language, currency } = useLanguage();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingLocations, setIsLoadingLocations] = useState(false);
  const [isLoadingPrice, setIsLoadingPrice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<BookingFormData>({
    rideType: 'airport-pickup',
    pickupLocation: '',
    dropoffLocation: '',
    date: '',
    time: '',
    flightNumber: '',
    passengerCount: 1,
    paymentMethod: 'cash',
    clientName: '',
    email: '',
    whatsappNumber: '',
    nationality: 'EU'
  });

  const [selectedDate, setSelectedDate] = useState<Date>();
  const [currentPrice, setCurrentPrice] = useState<number | null>(null);
  const [pickupLocations, setPickupLocations] = useState<string[]>([]);
  const [dropoffLocations, setDropoffLocations] = useState<string[]>([]);

  const totalSteps = 4;
  const isAirportRide = formData.rideType === 'airport-pickup' || formData.rideType === 'airport-dropoff';
  const requiresTwoCars = formData.passengerCount > 4;

  // Update price when locations change
  const updatePrice = async (pickup: string, dropoff: string, rideType: string) => {
    if (pickup && dropoff) {
      setIsLoadingPrice(true);
      logger.debug('Fetching price for transfer', { pickup, dropoff, rideType });
      try {
        const transferType = rideType as 'airport-pickup' | 'airport-dropoff' | 'city-to-city';
        const price = await getPrice(pickup, dropoff, transferType);
        logger.debug('Price calculated successfully', { price });
        setCurrentPrice(price);
      } catch (error) {
        logger.error('Error fetching price:', error);
        setCurrentPrice(null);
      } finally {
        setIsLoadingPrice(false);
      }
    } else {
      setCurrentPrice(null);
    }
  };

  const handleLocationChange = (field: 'pickupLocation' | 'dropoffLocation', value: string) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);
    updatePrice(newFormData.pickupLocation, newFormData.dropoffLocation, newFormData.rideType);
  };

  const handleRideTypeChange = (rideType: 'airport-pickup' | 'airport-dropoff' | 'city-to-city') => {
    setFormData(prev => ({ 
      ...prev, 
      rideType,
      pickupLocation: '',
      dropoffLocation: ''
    }));
    setCurrentPrice(null);
    loadLocations(rideType);
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date) {
      setFormData(prev => ({ ...prev, date: format(date, 'yyyy-MM-dd') }));
    }
  };

  const loadLocations = async (rideType: string) => {
    setIsLoadingLocations(true);
    try {
      const pickup = await getAvailableLocations(rideType, true);
      const dropoff = await getAvailableLocations(rideType, false);
      setPickupLocations(pickup);
      setDropoffLocations(dropoff);
    } catch (error) {
      logger.error('Error loading locations:', error);
    } finally {
      setIsLoadingLocations(false);
    }
  };

  // Load locations when ride type changes
  useEffect(() => {
    loadLocations(formData.rideType);
    
    if (formData.rideType === 'city-to-city') {
      setFormData(prev => ({ ...prev, nationality: undefined }));
    } else if (!formData.nationality) {
      setFormData(prev => ({ ...prev, nationality: 'EU' }));
    }
  }, [formData.rideType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (!currentPrice) {
        throw new Error('Price not calculated');
      }

      if (!isSupabaseConfigured()) {
        throw new Error('Supabase is not configured. Please set up your Supabase environment variables.');
      }

      const convertedPrice = convertPrice(currentPrice, currency);
      const vehicleCount = formData.passengerCount > 4 ? 2 : 1;
      const totalPrice = convertedPrice * vehicleCount;
      const reservationFee = Math.round((totalPrice * 0.1) * 100) / 100;
      const cashAmount = totalPrice - reservationFee;

      logger.info('Creating booking record...');
      const bookingResult = await createBooking(formData, {
        basePrice: convertedPrice,
        totalPrice: totalPrice,
        reservationFee: reservationFee,
        cashAmount: cashAmount,
        currency: currency,
        exchangeRate: 1.0
      });

      if (!bookingResult) {
        throw new Error('Failed to create booking record');
      }

      logger.info('Booking created successfully', { bookingId: bookingResult.bookingId });

      const bookingDetails = {
        bookingId: bookingResult.bookingId,
        rideType: formData.rideType,
        pickupLocation: formData.pickupLocation,
        dropoffLocation: formData.dropoffLocation,
        date: formData.date,
        time: formData.time,
        flightNumber: formData.flightNumber || '',
        arrivalTime: formData.arrivalTime || '',
        passengerCount: formData.passengerCount,
        clientName: formData.clientName,
        whatsappNumber: formData.whatsappNumber,
        nationality: formData.nationality,
        totalPrice: totalPrice,
        reservationFee: reservationFee,
      };

      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { 
          amount: reservationFee,
          bookingDetails: bookingDetails
        }
      });

      if (error) {
        logger.error('Edge function error:', error);
        throw new Error(`Payment setup failed: ${error.message}`);
      }

      if (!data?.sessionId) {
        throw new Error('Invalid response from payment service');
      }

      const updateSuccess = await updatePaymentWithStripeSession(
        data.sessionId,
        bookingResult.id
      );

      if (!updateSuccess) {
        logger.warn('Warning: Could not link Stripe session to payment');
      }

      const { error: stripeError } = await redirectToSecureCheckout(data.sessionId);

      if (stripeError) {
        throw new Error(stripeError.message);
      }

    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'There was an error processing your payment. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
      onStepChange?.(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      onStepChange?.(currentStep - 1);
    }
  };

  const canProceedToNextStep = () => {
    switch (currentStep) {
      case 1: // Ride type and locations
        return formData.rideType && formData.pickupLocation && formData.dropoffLocation;
      case 2: // Date and time
        return formData.date && formData.time;
      case 3: // Passenger info
        return formData.passengerCount > 0 && 
               (formData.rideType === 'city-to-city' || formData.nationality);
      case 4: // Contact info
        return formData.clientName && formData.email && formData.whatsappNumber;
      default:
        return false;
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-2">
        {currentStep > 1 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={prevStep}
            className="p-2 h-8 w-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
        <span className="text-sm font-medium text-gray-600">
          Step {currentStep} of {totalSteps}
        </span>
      </div>
      <div className="flex gap-1">
        {Array.from({ length: totalSteps }, (_, i) => (
          <div
            key={i}
            className={cn(
              "w-2 h-2 rounded-full transition-colors",
              i + 1 === currentStep ? "bg-primary" : "bg-gray-300"
            )}
          />
        ))}
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Select Transfer Type</h3>
        <RadioGroup 
          value={formData.rideType} 
          onValueChange={handleRideTypeChange}
          className="grid grid-cols-1 gap-3"
        >
          <Label className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer">
            <RadioGroupItem value="airport-pickup" />
            <div className="flex items-center gap-3">
              <Plane className="h-5 w-5 text-blue-600" />
              <div>
                <div className="font-medium">{t('airport_pickup')}</div>
                <div className="text-sm text-gray-500">From airport to city</div>
              </div>
            </div>
          </Label>
          <Label className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer">
            <RadioGroupItem value="airport-dropoff" />
            <div className="flex items-center gap-3">
              <Plane className="h-5 w-5 text-green-600" />
              <div>
                <div className="font-medium">{t('airport_dropoff')}</div>
                <div className="text-sm text-gray-500">From city to airport</div>
              </div>
            </div>
          </Label>
          <Label className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer">
            <RadioGroupItem value="city-to-city" />
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-purple-600" />
              <div>
                <div className="font-medium">{t('city_to_city')}</div>
                <div className="text-sm text-gray-500">Between cities</div>
              </div>
            </div>
          </Label>
        </RadioGroup>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Select Locations</h3>
        
        {isLoadingLocations ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {t('pickup_location')}
              </Label>
              <Select onValueChange={(value) => handleLocationChange('pickupLocation', value)}>
                <SelectTrigger>
                  <SelectValue placeholder={t('select_pickup')} />
                </SelectTrigger>
                <SelectContent>
                  {pickupLocations.map((location) => (
                    <SelectItem key={location} value={location}>{location}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {t('dropoff_location')}
              </Label>
              <Select onValueChange={(value) => handleLocationChange('dropoffLocation', value)}>
                <SelectTrigger>
                  <SelectValue placeholder={t('select_dropoff')} />
                </SelectTrigger>
                <SelectContent>
                  {dropoffLocations.map((location) => (
                    <SelectItem key={location} value={location}>{location}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {currentPrice && !isLoadingPrice && (
          <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="font-medium text-green-800">Estimated Price:</span>
              <span className="text-lg font-bold text-green-600">
                {formatPrice(convertPrice(currentPrice, currency), currency)}
              </span>
            </div>
          </div>
        )}

        {isLoadingPrice && <PriceDisplaySkeleton />}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Date & Time</h3>
      
      {formData.rideType === 'city-to-city' ? (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" />
              Pickup Date
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? format(selectedDate, "PPP") : "Select pickup date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleDateSelect}
                  disabled={(date) => date < new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Pickup Time
            </Label>
            <Input
              type="time"
              value={formData.time}
              onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
              required
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Plane className="h-4 w-4" />
                Flight Number
              </Label>
              <Input
                placeholder="e.g., FR-245"
                value={formData.flightNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, flightNumber: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4" />
                {formData.rideType === 'airport-pickup' ? 'Arrival' : 'Departure'} Date
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !selectedDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, "PPP") : `Select ${formData.rideType === 'airport-pickup' ? 'arrival' : 'departure'} date`}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={handleDateSelect}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {formData.rideType === 'airport-pickup' ? 'Estimated Arrival' : 'Flight Departure'} Time
            </Label>
            <Input
              type="time"
              value={formData.time}
              onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
              required
            />
          </div>
        </div>
      )}
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Passenger Information</h3>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            {t('passengers')}
          </Label>
          <Select 
            value={formData.passengerCount.toString()} 
            onValueChange={(value) => {
              const newFormData = { ...formData, passengerCount: parseInt(value) };
              setFormData(newFormData);
              updatePrice(newFormData.pickupLocation, newFormData.dropoffLocation, newFormData.rideType);
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1,2,3,4,5,6,7,8].map((num) => (
                <SelectItem key={num} value={num.toString()}>
                  {num} {num > 1 ? t('passengers_plural') : t('passenger')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {formData.rideType !== 'city-to-city' && (
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Flag className="h-4 w-4" />
              Nationality
              <span className="text-xs text-muted-foreground">(Required for airport transfers)</span>
            </Label>
            <Select 
              value={formData.nationality || 'EU'} 
              onValueChange={(value: 'EU' | 'US' | 'ISRL' | 'OTHER') => 
                setFormData(prev => ({ ...prev, nationality: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="EU">🇪🇺 European Union</SelectItem>
                <SelectItem value="US">🇺🇸 United States</SelectItem>
                <SelectItem value="ISRL">🇮🇱 Israel</SelectItem>
                <SelectItem value="OTHER">🌍 Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {requiresTwoCars && (
          <Alert className="border-amber-300 bg-amber-50 text-amber-800">
            <AlertCircle className="h-5 w-5 text-amber-600" />
            <AlertDescription>
              Due to regulation, 2 cars are required for more than 4 passengers.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Contact Information</h3>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <User className="h-4 w-4" />
            {t('full_name')}
          </Label>
          <Input
            placeholder={t('full_name_placeholder')}
            value={formData.clientName}
            onChange={(e) => setFormData(prev => ({ ...prev, clientName: e.target.value }))}
            required
          />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email
          </Label>
          <Input
            type="email"
            placeholder="john@example.com"
            value={formData.email || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            required
          />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <User className="h-4 w-4" />
            {t('whatsapp_number')}
          </Label>
          <Input
            placeholder="Enter your WhatsApp number"
            value={formData.whatsappNumber}
            onChange={(e) => setFormData(prev => ({ ...prev, whatsappNumber: e.target.value }))}
            required
          />
        </div>

        <div className="text-center text-sm text-destructive bg-destructive/10 p-3 rounded-lg border border-destructive/20">
          {t('nonRefundablePolicy')}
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

  if (isLoading) {
    return <BookingFormSkeleton />;
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <Card className="shadow-form bg-gradient-card">
        <CardHeader className="text-center py-6 bg-gradient-to-br from-blue-50 via-primary/5 to-purple-50 border-b-2 border-primary/20 shadow-sm">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-br from-primary/20 to-primary/30 p-3 rounded-full shadow-lg">
              <Car className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-primary mb-2">
            {t('book_transfer')}
          </CardTitle>
          <p className="text-muted-foreground text-sm">
            {t('professional_transfers')}
          </p>
        </CardHeader>
        
        <CardContent className="p-4">
          {renderStepIndicator()}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {renderCurrentStep()}
            
            <div className="flex gap-3 pt-4">
              {currentStep > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={prevStep}
                  className="flex-1"
                >
                  Previous
                </Button>
              )}
              
              {currentStep < totalSteps ? (
                <Button
                  type="button"
                  onClick={nextStep}
                  disabled={!canProceedToNextStep()}
                  className="flex-1"
                >
                  Next
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button 
                  type="submit" 
                  className="flex-1" 
                  disabled={!canProceedToNextStep() || isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-4 w-4" />
                      {t('payAndReserve')}
                      {currentPrice && ` (${formatPrice(convertPrice(currentPrice * 0.1, currency), currency)})`}
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
} 