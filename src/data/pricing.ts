export const pricingData = [
  // Airport Pickups & Drop-offs
  { from: 'Larnaca Airport', to: 'Famagusta', type: 'Airport Pickup', price: 80 },
  { from: 'Famagusta', to: 'Larnaca Airport', type: 'Airport Drop-off', price: 80 },
  { from: 'Larnaca Airport', to: 'Kyrenia', type: 'Airport Pickup', price: 85 },
  { from: 'Kyrenia', to: 'Larnaca Airport', type: 'Airport Drop-off', price: 85 },
  { from: 'Larnaca Airport', to: 'Nicosia', type: 'Airport Pickup', price: 50 },
  { from: 'Nicosia', to: 'Larnaca Airport', type: 'Airport Drop-off', price: 50 },
  { from: 'Larnaca Airport', to: 'Limassol', type: 'Airport Pickup', price: 65 },
  { from: 'Limassol', to: 'Larnaca Airport', type: 'Airport Drop-off', price: 65 },
  { from: 'Larnaca Airport', to: 'Ayia Napa', type: 'Airport Pickup', price: 45 },
  { from: 'Ayia Napa', to: 'Larnaca Airport', type: 'Airport Drop-off', price: 45 },
  { from: 'Ercan Airport', to: 'Famagusta', type: 'Airport Pickup', price: 45 },
  { from: 'Famagusta', to: 'Ercan Airport', type: 'Airport Drop-off', price: 45 },
  { from: 'Ercan Airport', to: 'Kyrenia', type: 'Airport Pickup', price: 40 },
  { from: 'Kyrenia', to: 'Ercan Airport', type: 'Airport Drop-off', price: 40 },
  { from: 'Ercan Airport', to: 'Nicosia', type: 'Airport Pickup', price: 30 },
  { from: 'Nicosia', to: 'Ercan Airport', type: 'Airport Drop-off', price: 30 },
  { from: 'Ercan Airport', to: 'Limassol', type: 'Airport Pickup', price: 95 },
  { from: 'Limassol', to: 'Ercan Airport', type: 'Airport Drop-off', price: 95 },
  { from: 'Paphos Airport', to: 'Limassol', type: 'Airport Pickup', price: 55 },
  { from: 'Limassol', to: 'Paphos Airport', type: 'Airport Drop-off', price: 55 },
  { from: 'Paphos Airport', to: 'Famagusta', type: 'Airport Pickup', price: 160 },
  { from: 'Famagusta', to: 'Paphos Airport', type: 'Airport Drop-off', price: 160 },

  // City to City
  { from: 'Famagusta', to: 'Kyrenia', type: 'City to City', price: 65 },
  { from: 'Kyrenia', to: 'Famagusta', type: 'City to City', price: 65 },
  { from: 'Famagusta', to: 'Nicosia', type: 'City to City', price: 55 },
  { from: 'Nicosia', to: 'Famagusta', type: 'City to City', price: 55 },
  { from: 'Kyrenia', to: 'Nicosia', type: 'City to City', price: 35 },
  { from: 'Nicosia', to: 'Kyrenia', type: 'City to City', price: 35 },
  { from: 'Ayia Napa', to: 'Famagusta', type: 'City to City', price: 35 },
  { from: 'Famagusta', to: 'Ayia Napa', type: 'City to City', price: 35 },
  { from: 'Limassol', to: 'Nicosia', type: 'City to City', price: 65 },
  { from: 'Nicosia', to: 'Limassol', type: 'City to City', price: 65 },
  { from: 'Limassol', to: 'Famagusta', type: 'City to City', price: 120 },
  { from: 'Famagusta', to: 'Limassol', type: 'City to City', price: 120 },
  { from: 'Kyrenia', to: 'Limassol', type: 'City to City', price: 130 },
  { from: 'Limassol', to: 'Kyrenia', type: 'City to City', price: 130 },
  { from: 'Paphos', to: 'Famagusta', type: 'City to City', price: 160 },
  { from: 'Famagusta', to: 'Paphos', type: 'City to City', price: 160 },
  { from: 'Paphos', to: 'Kyrenia', type: 'City to City', price: 175 },
  { from: 'Kyrenia', to: 'Paphos', type: 'City to City', price: 175 }
];

export const airports = [
  'Larnaca Airport',
  'Ercan Airport', 
  'Paphos Airport'
];

export const cityLocations = [
  'Famagusta',
  'Kyrenia',
  'Nicosia', 
  'Limassol',
  'Paphos',
  'Ayia Napa'
];

export const cities = [...cityLocations, ...airports];

export const getAvailableLocations = (rideType: string, isPickup: boolean) => {
  if (rideType === 'airport-pickup') {
    return isPickup ? airports : cityLocations;
  } else if (rideType === 'airport-dropoff') {
    return isPickup ? cityLocations : airports;
  } else {
    return cityLocations;
  }
};

export const getPrice = (from: string, to: string): number | null => {
  const route = pricingData.find(
    (item) => 
      (item.from === from && item.to === to) ||
      (item.from === to && item.to === from)
  );
  return route ? route.price : null;
};