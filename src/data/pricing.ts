export const pricingData = [
  // Airport Routes
  { from: 'Famagusta', to: 'Larnaca Airport', price: 45 },
  { from: 'Famagusta', to: 'Ercan Airport', price: 35 },
  { from: 'Kyrenia', to: 'Larnaca Airport', price: 55 },
  { from: 'Kyrenia', to: 'Ercan Airport', price: 25 },
  { from: 'Nicosia', to: 'Larnaca Airport', price: 40 },
  { from: 'Nicosia', to: 'Ercan Airport', price: 15 },
  { from: 'Limassol', to: 'Larnaca Airport', price: 30 },
  { from: 'Paphos', to: 'Larnaca Airport', price: 80 },
  
  // City to City Routes
  { from: 'Famagusta', to: 'Kyrenia', price: 40 },
  { from: 'Famagusta', to: 'Nicosia', price: 30 },
  { from: 'Famagusta', to: 'Limassol', price: 70 },
  { from: 'Kyrenia', to: 'Nicosia', price: 25 },
  { from: 'Kyrenia', to: 'Limassol', price: 85 },
  { from: 'Nicosia', to: 'Limassol', price: 60 },
  { from: 'Nicosia', to: 'Paphos', price: 90 },
  { from: 'Limassol', to: 'Paphos', price: 35 },
];

export const cities = [
  'Famagusta',
  'Kyrenia', 
  'Nicosia',
  'Limassol',
  'Paphos',
  'Larnaca Airport',
  'Ercan Airport'
];

export const getPrice = (from: string, to: string): number | null => {
  const route = pricingData.find(
    (item) => 
      (item.from === from && item.to === to) ||
      (item.from === to && item.to === from)
  );
  return route ? route.price : null;
};