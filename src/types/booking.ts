import { Currency } from '@/utils/currency';

export interface BookingFormData {
  rideType: 'airport-pickup' | 'airport-dropoff' | 'city-to-city';
  pickupLocation: string;
  dropoffLocation: string;
  date: string;
  time: string;
  flightNumber?: string;
  arrivalTime?: string;
  passengerCount: number;
  paymentMethod: 'cash' | 'bank-transfer';
  clientName: string;
  email: string;
  whatsappNumber: string;
  nationality?: 'EU' | 'US' | 'ISRL' | 'OTHER';
  currency?: Currency;
}

export interface PriceData {
  route: string;
  price: number;
  currency: string;
}

export interface WhatsAppMessage {
  phoneNumber: string;
  message: string;
}