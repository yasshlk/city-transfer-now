import { useState } from 'react';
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
import { CalendarIcon, Car, Plane, MapPin, Clock, Users, CreditCard, Phone, User, Flag, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BookingFormData } from '@/types/booking';
import { pricingData, getAvailableLocations } from '@/data/pricing';
import { formatWhatsAppMessage } from '@/utils/whatsapp';
import { toast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { convertPrice, formatPrice } from '@/utils/currency';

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
    whatsappNumber: '',
    nationality: 'EU'
  });

  const [selectedDate, setSelectedDate] = useState<Date>();
  const [currentPrice, setCurrentPrice] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showBankDetails, setShowBankDetails] = useState(false);

  // Update price when locations change
  const updatePrice = (pickup: string, dropoff: string, rideType: string) => {
    if (pickup && dropoff) {
      const route = pricingData.find(
        (item) => 
          (item.from === pickup && item.to === dropoff) ||
          (item.from === dropoff && item.to === pickup)
      );
      
      if (route) {
        const priceInEUR = route.price;
        setCurrentPrice(priceInEUR);
      } else {
        setCurrentPrice(null);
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
  
  // Get available locations based on ride type
  const pickupLocations = getAvailableLocations(formData.rideType, true);
  const dropoffLocations = getAvailableLocations(formData.rideType, false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Convert price to selected currency
      const finalPrice = currentPrice ? convertPrice(currentPrice, currency) : 0;
      
      // Format WhatsApp message
      const whatsappMessage = formatWhatsAppMessage({
        ...formData,
        currency
      }, finalPrice);
      
      // Create WhatsApp Web link
      const phoneNumber = '+357991234567'; // Replace with actual business number
      const encodedMessage = encodeURIComponent(whatsappMessage);
      const whatsappUrl = `https://wa.me/${phoneNumber.replace('+', '')}?text=${encodedMessage}`;
      
      // Open WhatsApp
      window.open(whatsappUrl, '_blank');
      
      toast({
        title: t('booking_success'),
        description: t('booking_success_desc'),
      });

      // Reset form
      setFormData({
        rideType: 'airport-pickup',
        pickupLocation: '',
        dropoffLocation: '',
        date: '',
        time: '',
        flightNumber: '',
        passengerCount: 1,
        paymentMethod: 'cash',
        clientName: '',
        whatsappNumber: '',
        nationality: 'EU'
      });
      setSelectedDate(undefined);
      setCurrentPrice(null);

    } catch (error) {
      toast({
        title: t('error'),
        description: t('error_desc'),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-form bg-gradient-card">
      <CardHeader className="text-center py-6">
        <CardTitle className="text-2xl md:text-3xl font-bold text-primary flex items-center justify-center gap-3">
          <Car className="h-7 w-7" />
          {t('book_transfer')}
        </CardTitle>
        <p className="text-muted-foreground text-lg">{t('professional_transfers')}</p>
      </CardHeader>
      
      <CardContent className="space-y-8 px-6 pb-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Ride Type Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">{t('select_transfer_type')}</Label>
            <RadioGroup 
              value={formData.rideType} 
              onValueChange={handleRideTypeChange}
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <Label htmlFor="pickup" className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer w-full">
                <RadioGroupItem value="airport-pickup" id="pickup" />
                <div className="flex items-center gap-2">
                  <Plane className="h-4 w-4" />
                  {t('airport_pickup')}
                </div>
              </Label>
              <Label htmlFor="dropoff" className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer w-full">
                <RadioGroupItem value="airport-dropoff" id="dropoff" />
                <div className="flex items-center gap-2">
                  <Plane className="h-4 w-4" />
                  {t('airport_dropoff')}
                </div>
              </Label>
              <Label htmlFor="city" className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer w-full">
                <RadioGroupItem value="city-to-city" id="city" />
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {t('city_to_city')}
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
              <Label htmlFor="dropoff" className="flex items-center gap-2">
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

          {/* Price Display */}
          {currentPrice && (
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6 text-center shadow-sm">
              <p className="text-sm text-green-700 font-medium mb-2">{t('estimated_price')}</p>
              <p className="text-3xl font-bold text-green-800 mb-2">
                {formatPrice(convertPrice(currentPrice, currency), currency)}
              </p>
              {currency !== 'EUR' && (
                <p className="text-sm text-green-600 mb-2">
                  €{currentPrice} ≈ {formatPrice(convertPrice(currentPrice, currency), currency)} (based on current rates)
                </p>
              )}
              {requiresTwoCars && (
                <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2 mt-2">
                  Price shown is per car (2 cars required)
                </p>
              )}
            </div>
          )}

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

          {/* Passenger Count and Nationality */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

            <div className="space-y-2">
              <Label htmlFor="nationality" className="flex items-center gap-2">
                <Flag className="h-4 w-4" />
                Nationality
              </Label>
              <Select 
                value={formData.nationality} 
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

          {/* Payment Method */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              {t('payment_method')}
            </Label>
            <RadioGroup 
              value={formData.paymentMethod} 
              onValueChange={(value: 'cash' | 'bank-transfer') => 
                setFormData(prev => ({ ...prev, paymentMethod: value }))}
              className="grid grid-cols-2 gap-4"
            >
              <Label htmlFor="cash" className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer w-full">
                <RadioGroupItem value="cash" id="cash" />
                <span>{t('cash')}</span>
              </Label>
              <Label htmlFor="transfer" className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer w-full">
                <RadioGroupItem value="bank-transfer" id="transfer" />
                <span>{t('bank_transfer')}</span>
              </Label>
            </RadioGroup>
            
            {/* Bank Details Button */}
            {formData.paymentMethod === 'bank-transfer' && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowBankDetails(!showBankDetails)}
                className="w-full mt-2"
              >
                <Eye className="h-4 w-4 mr-2" />
                {showBankDetails ? 'Hide Bank Details' : 'View Bank Details'}
              </Button>
            )}
            
            {/* Bank Details */}
            {formData.paymentMethod === 'bank-transfer' && showBankDetails && (
              <div className="mt-4 p-4 bg-secondary/20 rounded-lg border">
                <h4 className="font-semibold mb-2">Bank Transfer Details</h4>
                <div className="space-y-1 text-sm">
                  <p><strong>Bank:</strong> Bank of Cyprus</p>
                  <p><strong>Account Name:</strong> Cyprus Transfer Service</p>
                  <p><strong>IBAN:</strong> CY17 0020 0128 0000 0012 0052 7600</p>
                  <p><strong>Swift Code:</strong> BCYPCY2N</p>
                  <p className="text-muted-foreground text-xs mt-2">
                    Please include your booking reference in the payment description.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Client Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                {t('full_name')}
              </Label>
              <Input
                id="name"
                placeholder="John Doe"
                value={formData.clientName}
                onChange={(e) => setFormData(prev => ({ ...prev, clientName: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="whatsapp" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                {t('whatsapp_number')}
              </Label>
              <Input
                id="whatsapp"
                placeholder="+357 99 123456"
                value={formData.whatsappNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, whatsappNumber: e.target.value }))}
                required
              />
            </div>
          </div>

          {/* Continue Button */}
          <div className="space-y-4">
            <Button 
              type="submit" 
              variant="book" 
              size="lg" 
              className="w-full py-4 text-lg font-semibold"
              disabled={isSubmitting || !formData.pickupLocation || !formData.dropoffLocation || !formData.date || !formData.time || !formData.clientName || !formData.whatsappNumber}
            >
              {isSubmitting ? t('submitting') : 'Continue with WhatsApp →'}
            </Button>
            
            {/* WhatsApp Confirmation Notice */}
            <p className="text-sm text-muted-foreground text-center bg-blue-50 border border-blue-200 rounded-lg p-3">
              💬 Your request will be sent via WhatsApp. The driver will confirm manually.
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}