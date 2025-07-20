import { BookingFormData } from '@/types/booking';
import { Currency } from '@/utils/currency';

export const formatWhatsAppMessage = (booking: BookingFormData, price: number): string => {
  const rideTypeLabels = {
    'airport-pickup': 'Airport Pickup',
    'airport-dropoff': 'Airport Drop-off',
    'city-to-city': 'City to City'
  };

  const paymentLabels = {
    'cash': 'Cash',
    'bank-transfer': 'Bank Transfer'
  };

  const requiresTwoCars = booking.passengerCount > 4;
  const carInfo = requiresTwoCars ? `${booking.passengerCount} → 🚗 2 Cars Required` : `${booking.passengerCount}`;

  let message = `🚖 *New Transfer Booking*\n\n`;
  message += `🧑 *Name:* ${booking.clientName}\n`;
  message += `🗺️ *Route:* ${booking.pickupLocation} → ${booking.dropoffLocation}\n`;
  message += `📅 *Date & Time:* ${booking.date} @ ${booking.time}\n`;
  
  if (booking.flightNumber) {
    message += `✈️ *Flight:* ${booking.flightNumber}\n`;
  }
  
  message += `👥 *Passengers:* ${carInfo}\n`;
  message += `💰 *Payment:* ${paymentLabels[booking.paymentMethod]}\n`;
  
  if (price > 0) {
    const currencySymbols = { EUR: '€', USD: '$', GBP: '£', TRY: '₺' };
    const currencySymbol = currencySymbols[booking.currency || 'EUR'];
    const totalPrice = requiresTwoCars ? price * 2 : price;
    message += `💵 *Price:* ${currencySymbol}${totalPrice}${requiresTwoCars ? ` (${currencySymbol}${price} x 2 cars)` : ''}\n`;
  }
  
  message += `📞 *Client WhatsApp:* ${booking.whatsappNumber}\n`;
  message += `🚖 *Transfer Type:* ${rideTypeLabels[booking.rideType]}`;

  return message;
};