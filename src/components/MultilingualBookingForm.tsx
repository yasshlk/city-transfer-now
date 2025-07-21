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
import { CalendarIcon, Car, Plane, MapPin, Clock, Users, CreditCard, Phone, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BookingFormData } from '@/types/booking';
import { pricingData, cities } from '@/data/pricing';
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
    whatsappNumber: ''
  });

  const [selectedDate, setSelectedDate] = useState<Date>();
  const [currentPrice, setCurrentPrice] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    setFormData(prev => ({ ...prev, rideType }));
    updatePrice(formData.pickupLocation, formData.dropoffLocation, rideType);
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date) {
      setFormData(prev => ({ ...prev, date: format(date, 'yyyy-MM-dd') }));
    }
  };

  const isAirportRide = formData.rideType === 'airport-pickup' || formData.rideType === 'airport-dropoff';
  const requiresTwoCars = formData.passengerCount > 4;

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
        whatsappNumber: ''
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
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold text-primary flex items-center justify-center gap-2">
          <Car className="h-6 w-6" />
          {t('book_transfer')}
        </CardTitle>
        <p className="text-muted-foreground">{t('professional_transfers')}</p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Ride Type Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">{t('select_transfer_type')}</Label>
            <RadioGroup 
              value={formData.rideType} 
              onValueChange={handleRideTypeChange}
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer">
                <RadioGroupItem value="airport-pickup" id="pickup" />
                <Label htmlFor="pickup" className="flex items-center gap-2 cursor-pointer">
                  <Plane className="h-4 w-4" />
                  {t('airport_pickup')}
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer">
                <RadioGroupItem value="airport-dropoff" id="dropoff" />
                <Label htmlFor="dropoff" className="flex items-center gap-2 cursor-pointer">
                  <Plane className="h-4 w-4" />
                  {t('airport_dropoff')}
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer">
                <RadioGroupItem value="city-to-city" id="city" />
                <Label htmlFor="city" className="flex items-center gap-2 cursor-pointer">
                  <MapPin className="h-4 w-4" />
                  {t('city_to_city')}
                </Label>
              </div>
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
                  {cities.map((city) => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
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
                  {cities.map((city) => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Price Display */}
          {currentPrice && (
            <div className="bg-accent/10 border border-accent/20 rounded-lg p-4 text-center">
              <p className="text-sm text-muted-foreground">{t('estimated_price')}</p>
              <p className="text-2xl font-bold text-accent">
                {formatPrice(convertPrice(currentPrice, currency), currency)}
              </p>
              {currency !== 'EUR' && (
                <p className="text-xs text-muted-foreground mt-1">
                  €{currentPrice} ≈ {formatPrice(convertPrice(currentPrice, currency), currency)} (based on current rates)
                </p>
              )}
              {requiresTwoCars && (
                <p className="text-xs text-warning mt-1">Price shown is per car (2 cars required)</p>
              )}
            </div>
          )}

          {/* Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4" />
                {t('travel_date')}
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
                    {selectedDate ? format(selectedDate, "PPP") : t('pick_date')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={handleDateSelect}
                    disabled={(date) => date < new Date()}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="time" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                {t('time')}
              </Label>
              <Input
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                required
              />
            </div>
          </div>

          {/* Flight Number and Arrival Time (if airport ride) */}
          {isAirportRide && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="flight" className="flex items-center gap-2">
                  <Plane className="h-4 w-4" />
                  {t('flight_number')}
                </Label>
                <Input
                  id="flight"
                  placeholder="e.g., FR-245"
                  value={formData.flightNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, flightNumber: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="arrival-time" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {t('arrival_time')}
                </Label>
                <Input
                  id="arrival-time"
                  type="time"
                  value={formData.arrivalTime || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, arrivalTime: e.target.value }))}
                />
              </div>
            </div>
          )}

          {/* Passenger Count */}
          <div className="space-y-2">
            <Label htmlFor="passengers" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              {t('passengers')}
            </Label>
            <Select 
              value={formData.passengerCount.toString()} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, passengerCount: parseInt(value) }))}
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

          {/* Two Cars Alert */}
          {requiresTwoCars && (
            <Alert className="border-warning bg-warning/10">
              <Car className="h-4 w-4" />
              <AlertDescription>
                ⚠️ Due to regulation, 2 cars are required for more than 4 passengers.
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
              <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer">
                <RadioGroupItem value="cash" id="cash" />
                <Label htmlFor="cash" className="cursor-pointer">{t('cash')}</Label>
              </div>
              <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer">
                <RadioGroupItem value="bank-transfer" id="transfer" />
                <Label htmlFor="transfer" className="cursor-pointer">{t('bank_transfer')}</Label>
              </div>
            </RadioGroup>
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

          {/* Submit Button */}
          <Button 
            type="submit" 
            variant="book" 
            size="lg" 
            className="w-full"
            disabled={isSubmitting || !formData.pickupLocation || !formData.dropoffLocation || !formData.date || !formData.time || !formData.clientName || !formData.whatsappNumber}
          >
            {isSubmitting ? t('submitting') : t('book_via_whatsapp')}
          </Button>
          
          {/* WhatsApp Confirmation Notice */}
          <p className="text-sm text-muted-foreground text-center">
            Your request will be sent via WhatsApp. The driver will confirm manually.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}