export type Currency = 'EUR' | 'USD' | 'GBP' | 'TRY' | 'SAR';

// Exchange rates (in practice, these would come from an API)
const exchangeRates = {
  EUR: 1,
  USD: 1.08,
  GBP: 0.85,
  TRY: 35.50,
  SAR: 4.05
};

export const convertPrice = (priceInEUR: number, toCurrency: Currency): number => {
  const converted = priceInEUR * exchangeRates[toCurrency];
  
  // Round to flat numbers based on currency
  switch (toCurrency) {
    case 'EUR':
      return Math.round(converted / 5) * 5; // Round to nearest 5
    case 'USD':
      return Math.round(converted / 5) * 5; // Round to nearest 5
    case 'GBP':
      return Math.round(converted / 5) * 5; // Round to nearest 5
    case 'TRY':
      return Math.round(converted / 10) * 10; // Round to nearest 10
    case 'SAR':
      return Math.round(converted / 5) * 5; // Round to nearest 5
    default:
      return Math.round(converted);
  }
};

export const formatPrice = (price: number, currency: Currency): string => {
  const symbols = {
    EUR: '€',
    USD: '$',
    GBP: '£',
    TRY: '₺',
    SAR: 'ر.س'
  };
  
  return `${symbols[currency]}${price}`;
};