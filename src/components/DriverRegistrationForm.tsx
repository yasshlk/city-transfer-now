import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, User, Car, MapPin, Clock, FileText, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';

const DriverRegistrationForm = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    fullName: '',
    whatsapp: '',
    email: '',
    licenseNumber: '',
    experience: '',
    vehicleBrand: '',
    licensePlate: '',
    seats: '',
    hasAC: false,
    zones: {
      nicosia: false,
      kyrenia: false,
      famagusta: false,
      ercanAirport: false,
      other: false,
      otherText: ''
    },
    schedule: '',
    availableDays: {
      monday: false,
      tuesday: false,
      wednesday: false,
      thursday: false,
      friday: false,
      saturday: false,
      sunday: false
    },
    acceptTerms: false
  });

  const [files, setFiles] = useState({
    license: null as File | null,
    id: null as File | null
  });

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleZoneChange = (zone: string, checked: boolean | string) => {
    setFormData(prev => ({
      ...prev,
      zones: { ...prev.zones, [zone]: checked }
    }));
  };

  const handleDayChange = (day: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      availableDays: { ...prev.availableDays, [day]: checked }
    }));
  };

  const handleFileChange = (type: 'license' | 'id', file: File | null) => {
    setFiles(prev => ({ ...prev, [type]: file }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.fullName || !formData.whatsapp || !formData.licenseNumber || !files.license || !files.id || !formData.acceptTerms) {
      toast.error(t('error_desc'));
      return;
    }

    // Here you would normally send the data to your backend
    toast.success(t('booking_success_desc'));
    console.log('Driver registration data:', { formData, files });
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="container mx-auto max-w-4xl">
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-primary/10 p-3 rounded-full">
                <Car className="h-8 w-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-primary">
              {t('driver_registration')}
            </CardTitle>
            <p className="text-muted-foreground mt-2">
              {t('join_team')}
            </p>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* Personal Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <User className="h-5 w-5 text-primary" />
                  <h3 className="text-xl font-semibold">{t('personal_info')}</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">{t('full_name_required')}</Label>
                    <Input
                      id="fullName"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      placeholder={t('your_full_name')}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="whatsapp">{t('whatsapp_number_required')}</Label>
                    <Input
                      id="whatsapp"
                      type="tel"
                      value={formData.whatsapp}
                      onChange={(e) => handleInputChange('whatsapp', e.target.value)}
                      placeholder="+357 99 123456"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="email">{t('email_optional')}</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder={t('your_email')}
                    />
                  </div>
                </div>
              </div>

              {/* Driver Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="h-5 w-5 text-primary" />
                  <h3 className="text-xl font-semibold">{t('driver_info')}</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="licenseNumber">{t('license_number')}</Label>
                    <Input
                      id="licenseNumber"
                      value={formData.licenseNumber}
                      onChange={(e) => handleInputChange('licenseNumber', e.target.value)}
                      placeholder={t('license_placeholder')}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="experience">{t('years_experience')}</Label>
                    <Select onValueChange={(value) => handleInputChange('experience', value)}>
                      <SelectTrigger>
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
                  </div>
                  
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="licenseUpload">{t('license_upload')}</Label>
                    <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                      <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <Input
                        id="licenseUpload"
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => handleFileChange('license', e.target.files?.[0] || null)}
                        className="hidden"
                        required
                      />
                      <Label htmlFor="licenseUpload" className="cursor-pointer text-primary hover:underline">
                        {files.license ? files.license.name : t('click_upload_license')}
                      </Label>
                      <p className="text-sm text-muted-foreground mt-1">{t('file_format')}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Vehicle Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Car className="h-5 w-5 text-primary" />
                  <h3 className="text-xl font-semibold">{t('vehicle_info')}</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vehicleBrand">{t('vehicle_brand')}</Label>
                    <Input
                      id="vehicleBrand"
                      value={formData.vehicleBrand}
                      onChange={(e) => handleInputChange('vehicleBrand', e.target.value)}
                      placeholder={t('vehicle_placeholder')}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="licensePlate">{t('license_plate')}</Label>
                    <Input
                      id="licensePlate"
                      value={formData.licensePlate}
                      onChange={(e) => handleInputChange('licensePlate', e.target.value)}
                      placeholder={t('plate_placeholder')}
                    />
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
                      placeholder="4"
                    />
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

              {/* Service Areas */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="h-5 w-5 text-primary" />
                  <h3 className="text-xl font-semibold">{t('service_areas')}</h3>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { key: 'nicosia', label: t('nicosia') },
                    { key: 'kyrenia', label: t('kyrenia') },
                    { key: 'famagusta', label: t('famagusta') },
                    { key: 'ercanAirport', label: t('ercan_airport') }
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center space-x-2">
                      <Checkbox
                        id={key}
                        checked={formData.zones[key as keyof typeof formData.zones] as boolean}
                        onCheckedChange={(checked) => handleZoneChange(key, checked as boolean)}
                      />
                      <Label htmlFor={key}>{label}</Label>
                    </div>
                  ))}
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="other"
                    checked={formData.zones.other}
                    onCheckedChange={(checked) => handleZoneChange('other', checked as boolean)}
                  />
                  <Label htmlFor="other">{t('others')}</Label>
                </div>
                
                {formData.zones.other && (
                    <Input
                      placeholder={t('specify_other_areas')}
                      value={formData.zones.otherText}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        zones: { ...prev.zones, otherText: e.target.value }
                      }))}
                    />
                )}
              </div>

              {/* Availability */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Clock className="h-5 w-5 text-primary" />
                  <h3 className="text-xl font-semibold">{t('availability')}</h3>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="schedule">{t('time_range')}</Label>
                    <Input
                      id="schedule"
                      value={formData.schedule}
                      onChange={(e) => handleInputChange('schedule', e.target.value)}
                      placeholder={t('time_placeholder')}
                    />
                  </div>
                  
                  <div>
                    <Label className="text-base mb-3 block">{t('available_days')}</Label>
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
                  </div>
                </div>
              </div>

              {/* ID Upload and Terms */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="idUpload">{t('id_upload')}</Label>
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <Input
                      id="idUpload"
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => handleFileChange('id', e.target.files?.[0] || null)}
                      className="hidden"
                      required
                    />
                    <Label htmlFor="idUpload" className="cursor-pointer text-primary hover:underline">
                      {files.id ? files.id.name : t('click_upload_id')}
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">{t('file_format')}</p>
                  </div>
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

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="terms"
                    checked={formData.acceptTerms}
                    onCheckedChange={(checked) => handleInputChange('acceptTerms', checked)}
                    required
                  />
                  <Label htmlFor="terms" className="text-sm">
                    {t('accept_terms')}
                  </Label>
                </div>
              </div>

              <Button 
                type="submit" 
                size="lg" 
                className="w-full"
                disabled={!formData.acceptTerms}
              >
                {t('submit_application')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DriverRegistrationForm;