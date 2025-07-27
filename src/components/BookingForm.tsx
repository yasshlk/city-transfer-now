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
import { CalendarIcon, Car, Plane, MapPin, Clock, Users, CreditCard, User } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { BookingFormData } from '@/types/booking';
import { getPrice, cities } from '@/data/pricing';
import { formatWhatsAppMessage } from '@/utils/whatsapp';
import { toast } from '@/hooks/use-toast';

export default function BookingForm() {
  const { t } = useLanguage();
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

  // Update price when locations change
  const updatePrice = (pickup: string, dropoff: string) => {
    if (pickup && dropoff) {
      const price = getPrice(pickup, dropoff);
      setCurrentPrice(price);
    } else {
      setCurrentPrice(null);
    }
  };

  const handleLocationChange = (field: 'pickupLocation' | 'dropoffLocation', value: string) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);
    updatePrice(newFormData.pickupLocation, newFormData.dropoffLocation);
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
      // Format WhatsApp message
      const whatsappMessage = formatWhatsAppMessage(formData, currentPrice || 0);
      
      // Create WhatsApp Web link
      const phoneNumber = ''; // Will be set when contact information is available
      const encodedMessage = encodeURIComponent(whatsappMessage);
      const whatsappUrl = `https://wa.me/${phoneNumber.replace('+', '')}?text=${encodedMessage}`;
      
      // Open WhatsApp
      window.open(whatsappUrl, '_blank');
      
      toast({
        title: "Booking Submitted Successfully! 🚖",
        description: "Your booking details have been sent via WhatsApp. We'll contact you shortly to confirm.",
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
        email: '',
        whatsappNumber: '',
        nationality: 'EU'
      });
      setSelectedDate(undefined);
      setCurrentPrice(null);

    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit booking. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-form bg-gradient-card">
      <CardHeader className="text-center py-10 bg-gradient-to-br from-blue-50 via-primary/5 to-purple-50 border-b-2 border-primary/20 shadow-sm">
        <div className="flex justify-center mb-6">
          <div className="bg-gradient-to-br from-primary/20 to-primary/30 p-5 rounded-full shadow-lg">
            <Car className="h-10 w-10 text-primary" />
          </div>
        </div>
        <CardTitle className="text-4xl md:text-5xl font-bold text-primary mb-4 bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
          {t('book_transfer')}
        </CardTitle>
        <p className="text-muted-foreground text-xl font-medium max-w-lg mx-auto leading-relaxed mb-6">
          {t('professional_transfers')}
        </p>
        <div className="flex justify-center">
          <div className="flex items-center gap-8 text-sm font-medium">
            <div className="flex items-center gap-3 bg-green-50 px-4 py-2 rounded-full border border-green-200">
              <div className="w-3 h-3 bg-green-500 rounded-full shadow-sm"></div>
              <span className="text-green-700">{t('service_24_7')}</span>
            </div>
            <div className="flex items-center gap-3 bg-blue-50 px-4 py-2 rounded-full border border-blue-200">
              <div className="w-3 h-3 bg-blue-500 rounded-full shadow-sm"></div>
              <span className="text-blue-700">{t('professional_drivers')}</span>
            </div>
            <div className="flex items-center gap-3 bg-purple-50 px-4 py-2 rounded-full border border-purple-200">
              <div className="w-3 h-3 bg-purple-500 rounded-full shadow-sm"></div>
              <span className="text-purple-700">{t('fixed_prices')}</span>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Ride Type Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">{t('select_transfer_type')}</Label>
            <RadioGroup 
              value={formData.rideType} 
              onValueChange={(value: 'airport-pickup' | 'airport-dropoff' | 'city-to-city') => 
                setFormData(prev => ({ ...prev, rideType: value }))}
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
              <p className="text-sm text-muted-foreground">Estimated Price</p>
              <p className="text-2xl font-bold text-accent">€{currentPrice}</p>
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
                Travel Date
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
                    {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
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
                Time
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

          {/* Flight Number (if airport ride) */}
          {isAirportRide && (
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
              />
            </div>
          )}

          {/* Passenger Count */}
          <div className="space-y-2">
            <Label htmlFor="passengers" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Number of Passengers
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
                  <SelectItem key={num} value={num.toString()}>{num} passenger{num > 1 ? 's' : ''}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Two Cars Alert */}
          {requiresTwoCars && (
            <Alert className="border-warning bg-warning/10">
              <Car className="h-4 w-4" />
              <AlertDescription>
                Due to regulation, 2 cars are required for more than 4 passengers.
              </AlertDescription>
            </Alert>
          )}

          {/* Payment Method */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Payment Method
            </Label>
            <RadioGroup 
              value={formData.paymentMethod} 
              onValueChange={(value: 'cash' | 'bank-transfer') => 
                setFormData(prev => ({ ...prev, paymentMethod: value }))}
              className="grid grid-cols-2 gap-4"
            >
              <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer">
                <RadioGroupItem value="cash" id="cash" />
                <Label htmlFor="cash" className="cursor-pointer">Cash</Label>
              </div>
              <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer">
                <RadioGroupItem value="bank-transfer" id="transfer" />
                <Label htmlFor="transfer" className="cursor-pointer">Bank Transfer</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Client Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Full Name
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
                <User className="h-4 w-4" />
                WhatsApp Number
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

          {/* Submit Button */}
          <Button 
            type="submit" 
            variant="book" 
            size="lg" 
            className="w-full"
            disabled={isSubmitting || !formData.pickupLocation || !formData.dropoffLocation || !formData.date || !formData.time || !formData.clientName || !formData.whatsappNumber}
          >
            {isSubmitting ? 'Submitting...' : 'Book Transfer via WhatsApp'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}