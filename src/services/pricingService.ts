import { supabase } from '@/lib/supabase';

export interface Location {
  id: number;
  name_en: string;
  name_tr: string;
  type: 'airport' | 'city';
  code?: string;
}

export interface PricingRoute {
  id: number;
  from_location: Location[];
  to_location: Location[];
  transfer_type: 'airport-pickup' | 'airport-dropoff' | 'city-to-city';
  price_eur: number;
  is_active: boolean;
}

// Fetch all locations
export const fetchLocations = async (): Promise<Location[]> => {
  const { data, error } = await supabase
    .from('locations')
    .select('*')
    .order('name_en');

  if (error) {
    console.error('Error fetching locations:', error);
    throw error;
  }

  return data || [];
};

// Fetch locations by type
export const fetchLocationsByType = async (type: 'airport' | 'city'): Promise<Location[]> => {
  const { data, error } = await supabase
    .from('locations')
    .select('*')
    .eq('type', type)
    .order('name_en');

  if (error) {
    console.error('Error fetching locations by type:', error);
    throw error;
  }

  return data || [];
};

// Fetch price for a specific route
export const fetchPrice = async (
  fromLocation: string,
  toLocation: string,
  transferType: 'airport-pickup' | 'airport-dropoff' | 'city-to-city'
): Promise<number | null> => {
  try {
    // First, get location IDs by name
    const { data: fromLocs } = await supabase
      .from('locations')
      .select('id')
      .eq('name_en', fromLocation)
      .single();
    
    const { data: toLocs } = await supabase
      .from('locations')
      .select('id')
      .eq('name_en', toLocation)
      .single();
    
    if (!fromLocs || !toLocs) {
      console.log('Location not found:', { fromLocation, toLocation });
      return null;
    }
    
    // Then query pricing with location IDs
    const { data, error } = await supabase
      .from('pricing')
      .select('price_eur')
      .eq('transfer_type', transferType)
      .eq('is_active', true)
      .or(`and(from_location_id.eq.${fromLocs.id},to_location_id.eq.${toLocs.id}),and(from_location_id.eq.${toLocs.id},to_location_id.eq.${fromLocs.id})`);

    if (error) {
      console.error('Error fetching price:', error);
      return null;
    }

    return data && data.length > 0 ? data[0].price_eur : null;
  } catch (error) {
    console.error('Error in fetchPrice:', error);
    return null;
  }
};

// Fetch all pricing routes
export const fetchAllPricing = async (): Promise<PricingRoute[]> => {
  const { data, error } = await supabase
    .from('pricing')
    .select(`
      id,
      transfer_type,
      price_eur,
      is_active,
      from_location:locations!pricing_from_location_id_fkey(*),
      to_location:locations!pricing_to_location_id_fkey(*)
    `)
    .eq('is_active', true)
    .order('price_eur');

  if (error) {
    console.error('Error fetching all pricing:', error);
    throw error;
  }

  return (data || []) as PricingRoute[];
};

// Get available locations based on ride type (for booking form)
export const getAvailableLocations = async (
  rideType: 'airport-pickup' | 'airport-dropoff' | 'city-to-city',
  isPickup: boolean
): Promise<string[]> => {
  try {
    if (rideType === 'airport-pickup') {
      const locations = await fetchLocationsByType(isPickup ? 'airport' : 'city');
      return locations.map(loc => loc.name_en);
    } else if (rideType === 'airport-dropoff') {
      const locations = await fetchLocationsByType(isPickup ? 'city' : 'airport');
      return locations.map(loc => loc.name_en);
    } else {
      // city-to-city
      const locations = await fetchLocationsByType('city');
      return locations.map(loc => loc.name_en);
    }
  } catch (error) {
    console.error('Error getting available locations:', error);
    // Fallback to static data if database fails
    return getStaticLocations(rideType, isPickup);
  }
};

// Fallback static data (same as before)
const getStaticLocations = (rideType: string, isPickup: boolean): string[] => {
  const airports = ['Larnaca Airport', 'Ercan Airport', 'Paphos Airport'];
  const cities = ['Famagusta', 'Kyrenia', 'Nicosia', 'Limassol', 'Paphos', 'Ayia Napa'];

  if (rideType === 'airport-pickup') {
    return isPickup ? airports : cities;
  } else if (rideType === 'airport-dropoff') {
    return isPickup ? cities : airports;
  } else {
    return cities;
  }
};

// Get price with fallback to static data
export const getPrice = async (from: string, to: string, transferType: 'airport-pickup' | 'airport-dropoff' | 'city-to-city'): Promise<number | null> => {
  try {
    return await fetchPrice(from, to, transferType);
  } catch (error) {
    console.error('Error fetching price from database, using fallback:', error);
    // Fallback to static pricing if database fails
    return getStaticPrice(from, to);
  }
};

// Static fallback pricing (same as your original data)
const getStaticPrice = (from: string, to: string): number | null => {
  const staticPricing = [
    { from: 'Larnaca Airport', to: 'Famagusta', price: 80 },
    { from: 'Larnaca Airport', to: 'Kyrenia', price: 85 },
    { from: 'Larnaca Airport', to: 'Nicosia', price: 50 },
    { from: 'Larnaca Airport', to: 'Limassol', price: 65 },
    { from: 'Larnaca Airport', to: 'Ayia Napa', price: 45 },
    { from: 'Ercan Airport', to: 'Famagusta', price: 45 },
    { from: 'Ercan Airport', to: 'Kyrenia', price: 40 },
    { from: 'Ercan Airport', to: 'Nicosia', price: 30 },
    { from: 'Ercan Airport', to: 'Limassol', price: 95 },
    { from: 'Paphos Airport', to: 'Limassol', price: 55 },
    { from: 'Paphos Airport', to: 'Famagusta', price: 160 },
    { from: 'Famagusta', to: 'Kyrenia', price: 65 },
    { from: 'Famagusta', to: 'Nicosia', price: 55 },
    { from: 'Kyrenia', to: 'Nicosia', price: 35 },
    { from: 'Ayia Napa', to: 'Famagusta', price: 35 },
    { from: 'Limassol', to: 'Nicosia', price: 65 },
    { from: 'Limassol', to: 'Famagusta', price: 120 },
    { from: 'Kyrenia', to: 'Limassol', price: 130 },
    { from: 'Paphos', to: 'Famagusta', price: 160 },
    { from: 'Paphos', to: 'Kyrenia', price: 175 }
  ];

  const route = staticPricing.find(
    (item) => 
      (item.from === from && item.to === to) ||
      (item.from === to && item.to === from)
  );
  
  return route ? route.price : null;
}; 