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
import { CalendarIcon, Car, Plane, MapPin, Clock, Users, CreditCard, User, Flag, Eye, Loader2, Mail, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BookingFormData } from '@/types/booking';
import { getAvailableLocations, getPrice } from '@/services/pricingService';
import { createBooking } from '@/services/bookingService';
import { updatePaymentWithStripeSession } from '@/services/paymentService';
import { formatWhatsAppMessage } from '@/utils/whatsapp';
import { toast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { convertPrice, formatPrice } from '@/utils/currency';
import { redirectToSecureCheckout } from '@/lib/secureStripe';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { logger } from '@/lib/logger';
import { Skeleton } from '@/components/ui/skeleton';

export default function MultilingualBookingForm() {
  const { t, language, currency } = useLanguage();
  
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingLocations, setIsLoadingLocations] = useState(false);
  const [isLoadingPrice, setIsLoadingPrice] = useState(false);
  const [showBankDetails, setShowBankDetails] = useState(false);

  const [pickupLocations, setPickupLocations] = useState<string[]>([]);
  const [dropoffLocations, setDropoffLocations] = useState<string[]>([]);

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
      pickupLocation: '', // Reset locations when ride type changes
      dropoffLocation: ''
    }));
    setCurrentPrice(null); // Reset price
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date) {
      setFormData(prev => ({ ...prev, date: format(date, 'yyyy-MM-dd') }));
    }
  };

  const isAirportRide = formData.rideType === 'airport-pickup' || formData.rideType === 'airport-dropoff';
  const requiresTwoCars = formData.passengerCount > 4;
  
  // Load locations when ride type changes
  useEffect(() => {
    const loadLocations = async () => {
      setIsLoadingLocations(true);
      try {
        const pickup = await getAvailableLocations(formData.rideType, true);
        const dropoff = await getAvailableLocations(formData.rideType, false);
        setPickupLocations(pickup);
        setDropoffLocations(dropoff);
      } catch (error) {
        logger.error('Error loading locations:', error);
      } finally {
        setIsLoadingLocations(false);
      }
    };
    
    loadLocations();
    
    // Clear nationality for city-to-city transfers, set default for airport transfers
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

      // Check if Supabase is configured
      if (!isSupabaseConfigured()) {
        throw new Error('Supabase is not configured. Please set up your Supabase environment variables.');
      }

      // Convert price to selected currency
      const convertedPrice = convertPrice(currentPrice, currency);
      const vehicleCount = formData.passengerCount > 4 ? 2 : 1;
      const totalPrice = convertedPrice * vehicleCount;
      const reservationFee = Math.round((totalPrice * 0.1) * 100) / 100;
      const cashAmount = totalPrice - reservationFee;

      // Step 1: Create booking record in database (with payment_status: 'pending')
      logger.info('Creating booking record...');
      const bookingResult = await createBooking(formData, {
        basePrice: convertedPrice,
        totalPrice: totalPrice,
        reservationFee: reservationFee,
        cashAmount: cashAmount,
        currency: currency,
        exchangeRate: 1.0 // TODO: Add real exchange rate calculation
      });

      if (!bookingResult) {
        throw new Error('Failed to create booking record');
      }

      logger.info('Booking created successfully', { bookingId: bookingResult.bookingId });

      // Step 2: Create Stripe checkout session
      logger.info('Creating Stripe checkout session...');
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

      // Step 3: Update payment with Stripe session ID
      logger.info('Linking Stripe session to payment...');
      const updateSuccess = await updatePaymentWithStripeSession(
        data.sessionId,
        bookingResult.id
      );

      if (!updateSuccess) {
        logger.warn('Warning: Could not link Stripe session to payment');
      }

      // Step 4: Redirect to Stripe checkout
      logger.info('Redirecting to Stripe checkout...');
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
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-form bg-gradient-card">
      <CardHeader className="text-center py-6 md:py-10 bg-gradient-to-br from-blue-50 via-primary/5 to-purple-50 border-b-2 border-primary/20 shadow-sm">
        <div className="flex justify-center mb-4 md:mb-6">
          <div className="bg-gradient-to-br from-primary/20 to-primary/30 p-3 md:p-5 rounded-full shadow-lg">
            <Car className="h-8 w-8 md:h-10 md:w-10 text-primary" />
          </div>
        </div>
        <CardTitle className="text-2xl md:text-4xl lg:text-5xl font-bold text-primary mb-2 md:mb-4 bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
          {t('book_transfer')}
        </CardTitle>
        <p className="text-muted-foreground text-base md:text-xl font-medium max-w-lg mx-auto leading-relaxed mb-4 md:mb-6">
          {t('professional_transfers')}
        </p>
        <div className="flex justify-center">
          <div className="flex flex-col sm:flex-row items-center gap-2 md:gap-8 text-xs md:text-sm font-medium">
            <div className="flex items-center gap-2 md:gap-3 bg-green-50 px-3 md:px-4 py-1.5 md:py-2 rounded-full border border-green-200">
              <div className="w-2 h-2 md:w-3 md:h-3 bg-green-500 rounded-full shadow-sm"></div>
              <span className="text-green-700">{t('service_24_7')}</span>
            </div>
            <div className="flex items-center gap-2 md:gap-3 bg-blue-50 px-3 md:px-4 py-1.5 md:py-2 rounded-full border border-blue-200">
              <div className="w-2 h-2 md:w-3 md:h-3 bg-blue-500 rounded-full shadow-sm"></div>
              <span className="text-blue-700">{t('professional_drivers')}</span>
            </div>
            <div className="flex items-center gap-2 md:gap-3 bg-purple-50 px-3 md:px-4 py-1.5 md:py-2 rounded-full border border-purple-200">
              <div className="w-2 h-2 md:w-3 md:h-3 bg-purple-500 rounded-full shadow-sm"></div>
              <span className="text-purple-700">{t('fixed_prices')}</span>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6 md:space-y-8 px-4 md:px-6 pb-6 md:pb-8">
        <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
          {/* Ride Type Selection */}
          <div className="space-y-3">
            <Label className="text-sm md:text-base font-semibold">{t('select_transfer_type')}</Label>
            <RadioGroup 
              value={formData.rideType} 
              onValueChange={handleRideTypeChange}
              className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4"
            >
              <Label htmlFor="pickup" className="flex items-center space-x-2 p-3 md:p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer w-full transition-colors">
                <RadioGroupItem value="airport-pickup" id="pickup" />
                <div className="flex items-center gap-2">
                  <Plane className="h-4 w-4 text-blue-600" />
                  <span className="text-sm md:text-base">{t('airport_pickup')}</span>
                </div>
              </Label>
              <Label htmlFor="dropoff" className="flex items-center space-x-2 p-3 md:p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer w-full transition-colors">
                <RadioGroupItem value="airport-dropoff" id="dropoff" />
                <div className="flex items-center gap-2">
                  <Plane className="h-4 w-4 text-green-600" />
                  <span className="text-sm md:text-base">{t('airport_dropoff')}</span>
                </div>
              </Label>
              <Label htmlFor="city" className="flex items-center space-x-2 p-3 md:p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer w-full transition-colors">
                <RadioGroupItem value="city-to-city" id="city" />
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-purple-600" />
                  <span className="text-sm md:text-base">{t('city_to_city')}</span>
                </div>
              </Label>
            </RadioGroup>
          </div>

          {/* Location Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="pickup" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {t('pickup_location')}
              </Label>
              {isLoadingLocations ? (
                <Skeleton className="h-10 w-full" />
              ) : (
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
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="dropoff" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {t('dropoff_location')}
              </Label>
              {isLoadingLocations ? (
                <Skeleton className="h-10 w-full" />
              ) : (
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
              )}
            </div>
          </div>



          {/* Estimated Price */}
          {isLoadingPrice ? (
            <div className="bg-primary/5 border border-primary/20 p-4 rounded-lg">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-6 w-24" />
                </div>
                <div className="border-t pt-3 space-y-2">
                  <div className="flex justify-between">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <div className="flex justify-between">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
              </div>
            </div>
          ) : isLoadingPrice ? (
            <div className="bg-gradient-to-br from-blue-50 via-white to-green-50 border-2 border-blue-200/50 p-6 rounded-xl shadow-lg">
              <div className="space-y-4">
                {/* Loading Animation */}
                <div className="text-center pb-4 border-b border-blue-200/30">
                  <div className="text-sm text-blue-600 font-medium mb-1">Calculating Price</div>
                  <div className="flex items-center justify-center gap-2">
                    <div className="text-3xl font-bold text-blue-700">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                        <span className="animate-pulse">Calculating...</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Loading Skeleton for Price Breakdown */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-white/60 rounded-lg border border-blue-100">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm font-medium text-gray-700">Reservation Fee (10%)</span>
                    </div>
                    <div className="w-16 h-6 bg-blue-200 rounded animate-pulse"></div>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 bg-green-50/60 rounded-lg border border-green-100">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium text-gray-700">Cash Payment (90%)</span>
                    </div>
                    <div className="w-20 h-6 bg-green-200 rounded animate-pulse"></div>
                  </div>
                </div>
                
                {/* Loading Info Box */}
                <div className="bg-blue-50/50 border border-blue-200/50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-sm text-blue-700">
                    <Info className="h-4 w-4" />
                    <span>Please wait while we calculate your ride cost...</span>
                  </div>
                </div>
              </div>
            </div>
          ) : currentPrice ? (
            <div className="bg-gradient-to-br from-blue-50 via-white to-green-50 border-2 border-blue-200/50 p-6 rounded-xl shadow-lg animate-in fade-in duration-500">
              <div className="space-y-4">
                {/* Main Price Display */}
                <div className="text-center pb-4 border-b border-blue-200/30">
                  <div className="text-sm text-blue-600 font-medium mb-1">Total Ride Cost</div>
                  <div className="text-3xl font-bold text-blue-700">
                    {formatPrice(convertPrice(currentPrice, currency), currency)}
                  </div>
                </div>
                
                {/* Price Breakdown */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-white/60 rounded-lg border border-blue-100">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm font-medium text-gray-700">Reservation Fee (10%)</span>
                    </div>
                    <span className="text-lg font-semibold text-blue-600">
                      {formatPrice(convertPrice(currentPrice * 0.1, currency), currency)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 bg-green-50/60 rounded-lg border border-green-100">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium text-gray-700">Cash Payment (90%)</span>
                    </div>
                    <span className="text-lg font-semibold text-green-600">
                      {formatPrice(convertPrice(currentPrice * 0.9, currency), currency)}
                    </span>
                  </div>
                </div>
                
                {/* Info Box */}
                <div className="bg-blue-50/50 border border-blue-200/50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-sm text-blue-700">
                    <Info className="h-4 w-4" />
                    <span>Pay only 10% now to secure your ride</span>
                  </div>
                </div>
                
                {requiresTwoCars && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-sm text-amber-700">
                      <AlertTriangle className="h-4 w-4" />
                      <span>Price shown is per car (2 cars required)</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* Date and Time based on ride type */}
          {formData.rideType === 'city-to-city' ? (
            // City to City: Only pickup date and time
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                <Label htmlFor="pickup-time" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Pickup Time
                </Label>
                <Input
                  id="pickup-time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                  required
                />
              </div>
            </div>
          ) : formData.rideType === 'airport-pickup' ? (
            // Airport Pickup: Flight details and arrival time
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="flight" className="flex items-center gap-2">
                    <Plane className="h-4 w-4" />
                    Flight Number
                  </Label>
                  <Input
                    id="flight"
                    placeholder="e.g., FR-245"
                    value={formData.flightNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, flightNumber: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4" />
                    Arrival Date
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
                        {selectedDate ? format(selectedDate, "PPP") : "Select arrival date"}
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
                <Label htmlFor="arrival-time" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Estimated Arrival Time
                </Label>
                <Input
                  id="arrival-time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                  required
                />
              </div>
            </div>
          ) : (
            // Airport Drop-off: Flight departure details
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="flight" className="flex items-center gap-2">
                    <Plane className="h-4 w-4" />
                    Flight Number
                  </Label>
                  <Input
                    id="flight"
                    placeholder="e.g., FR-245"
                    value={formData.flightNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, flightNumber: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4" />
                    Departure Date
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
                        {selectedDate ? format(selectedDate, "PPP") : "Select departure date"}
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
                <Label htmlFor="departure-time" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Flight Departure Time
                </Label>
                <Input
                  id="departure-time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                  required
                />
              </div>
            </div>
          )}

          {/* Passenger Count and Nationality (if needed) */}
          <div className={`grid grid-cols-1 ${formData.rideType !== 'city-to-city' ? 'md:grid-cols-2' : ''} gap-4`}>
            <div className="space-y-2">
              <Label htmlFor="passengers" className="flex items-center gap-2">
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

            {/* Only show nationality for airport transfers */}
            {formData.rideType !== 'city-to-city' && (
              <div className="space-y-2">
                <Label htmlFor="nationality" className="flex items-center gap-2">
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
          </div>

          {/* Two Cars Alert */}
          {requiresTwoCars && (
            <Alert className="border-amber-300 bg-amber-50 text-amber-800">
              <Car className="h-5 w-5 text-amber-600" />
              <AlertDescription className="flex items-center gap-2">
                <span className="text-lg">⚠️</span>
                <span className="font-medium">Due to regulation, 2 cars are required for more than 4 passengers.</span>
              </AlertDescription>
            </Alert>
          )}


          {/* Client Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                {t('full_name')}
              </Label>
              <Input
                id="name"
                placeholder={t('full_name_placeholder')}
                value={formData.clientName}
                onChange={(e) => setFormData(prev => ({ ...prev, clientName: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="john@example.com"
                value={formData.email || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="whatsapp" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                {t('whatsapp_number')}
              </Label>
              <Input
                id="whatsapp"
                placeholder="Enter your WhatsApp number"
                value={formData.whatsappNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, whatsappNumber: e.target.value }))}
                required
              />
            </div>
          </div>

          {/* Non-refundable Policy */}
          <div className="text-center text-sm text-destructive bg-destructive/10 p-3 rounded-lg border border-destructive/20">
            {t('nonRefundablePolicy')}
          </div>

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full h-12 md:h-14 text-base md:text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]" 
            disabled={!formData.pickupLocation || !formData.dropoffLocation || !formData.date || !formData.time || !formData.clientName || !formData.email || !formData.whatsappNumber || isSubmitting || !currentPrice}
            variant="book"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 md:h-5 md:w-5 animate-spin" />
                <span className="text-sm md:text-base">Processing...</span>
              </>
            ) : (
              <>
                <CreditCard className="mr-2 h-4 w-4 md:h-5 md:w-5" />
                <span className="text-sm md:text-base">{t('payAndReserve')}</span>
                {currentPrice && (
                  <span className="ml-2 text-xs md:text-sm opacity-90">
                    ({formatPrice(convertPrice(currentPrice * 0.1, currency), currency)})
                  </span>
                )}
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}