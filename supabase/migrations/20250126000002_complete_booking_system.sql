-- Drop existing tables if they exist
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS pricing CASCADE;
DROP TABLE IF EXISTS locations CASCADE;
DROP TABLE IF EXISTS booking_status_history CASCADE;
DROP TABLE IF EXISTS drivers CASCADE;
DROP TABLE IF EXISTS vehicles CASCADE;

-- Create locations table with Turkish and English names
CREATE TABLE locations (
  id SERIAL PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_tr TEXT,
  type TEXT NOT NULL CHECK (type IN ('airport', 'city')),
  code TEXT UNIQUE, -- Airport codes like ECN, LCA, PFO
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create pricing table with distance information
CREATE TABLE pricing (
  id SERIAL PRIMARY KEY,
  from_location_id INTEGER NOT NULL REFERENCES locations(id),
  to_location_id INTEGER NOT NULL REFERENCES locations(id),
  transfer_type TEXT NOT NULL CHECK (transfer_type IN ('airport-pickup', 'airport-dropoff', 'city-to-city')),
  price_eur DECIMAL(10,2) NOT NULL,
  distance_km INTEGER,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(from_location_id, to_location_id, transfer_type)
);

-- Create drivers table
CREATE TABLE drivers (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  license_number TEXT UNIQUE NOT NULL,
  years_experience INTEGER,
  languages TEXT[], -- Array of languages like ['en', 'tr', 'gr']
  service_areas TEXT[], -- Array of service areas
  is_active BOOLEAN DEFAULT TRUE,
  rating DECIMAL(3,2) DEFAULT 5.00,
  total_rides INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create vehicles table
CREATE TABLE vehicles (
  id SERIAL PRIMARY KEY,
  driver_id INTEGER REFERENCES drivers(id),
  brand_model TEXT NOT NULL,
  license_plate TEXT UNIQUE NOT NULL,
  seat_count INTEGER NOT NULL DEFAULT 4,
  has_ac BOOLEAN DEFAULT TRUE,
  vehicle_type TEXT DEFAULT 'sedan' CHECK (vehicle_type IN ('sedan', 'suv', 'van', 'luxury')),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create bookings table
CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  booking_id TEXT UNIQUE NOT NULL, -- BK20250126001
  
  -- Customer information
  client_name TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  email TEXT,
  nationality TEXT DEFAULT 'OTHER' CHECK (nationality IN ('EU', 'US', 'ISRL', 'OTHER')),
  
  -- Trip details
  ride_type TEXT NOT NULL CHECK (ride_type IN ('airport-pickup', 'airport-dropoff', 'city-to-city')),
  from_location_id INTEGER NOT NULL REFERENCES locations(id),
  to_location_id INTEGER NOT NULL REFERENCES locations(id),
  
  -- Date and time
  trip_date DATE NOT NULL,
  trip_time TIME NOT NULL,
  flight_number TEXT,
  flight_time TIME,
  
  -- Passengers and vehicles
  passenger_count INTEGER NOT NULL DEFAULT 1,
  vehicle_count INTEGER NOT NULL DEFAULT 1, -- Calculated based on passenger count
  
  -- Pricing
  base_price_eur DECIMAL(10,2) NOT NULL,
  total_price_eur DECIMAL(10,2) NOT NULL, -- base_price * vehicle_count
  reservation_fee_eur DECIMAL(10,2) NOT NULL, -- 10% of total
  cash_amount_eur DECIMAL(10,2) NOT NULL, -- 90% of total
  currency_used TEXT DEFAULT 'EUR',
  exchange_rate DECIMAL(10,4) DEFAULT 1.0000,
  
  -- Payment
  stripe_session_id TEXT,
  stripe_payment_intent_id TEXT,
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  paid_at TIMESTAMP WITH TIME ZONE,
  
  -- Assignment
  assigned_driver_id INTEGER REFERENCES drivers(id),
  assigned_vehicle_id INTEGER REFERENCES vehicles(id),
  
  -- Status tracking
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'assigned', 'in_progress', 'completed', 'cancelled')),
  
  -- Special requirements
  special_requests TEXT,
  notes TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  confirmed_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Create booking status history table
CREATE TABLE booking_status_history (
  id SERIAL PRIMARY KEY,
  booking_id INTEGER NOT NULL REFERENCES bookings(id),
  old_status TEXT,
  new_status TEXT NOT NULL,
  changed_by TEXT, -- 'system', 'admin', 'driver', 'customer'
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_locations_type ON locations(type);
CREATE INDEX idx_locations_active ON locations(is_active);
CREATE INDEX idx_pricing_from_location ON pricing(from_location_id);
CREATE INDEX idx_pricing_to_location ON pricing(to_location_id);
CREATE INDEX idx_pricing_type ON pricing(transfer_type);
CREATE INDEX idx_pricing_active ON pricing(is_active);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_date ON bookings(trip_date);
CREATE INDEX idx_bookings_payment_status ON bookings(payment_status);
CREATE INDEX idx_bookings_driver ON bookings(assigned_driver_id);
CREATE INDEX idx_drivers_active ON drivers(is_active);
CREATE INDEX idx_vehicles_driver ON vehicles(driver_id);

-- Enable Row Level Security
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_status_history ENABLE ROW LEVEL SECURITY;

-- Create policies (allow read access for all, admin/driver access for specific operations)
CREATE POLICY "Allow read access to locations" ON locations FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Allow read access to pricing" ON pricing FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Allow insert bookings" ON bookings FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow read own bookings" ON bookings FOR SELECT TO authenticated USING (true);

-- Insert airport locations
INSERT INTO locations (name_en, name_tr, type, code) VALUES
  ('Ercan International Airport (ECN)', 'Ercan Uluslararası Havalimanı', 'airport', 'ECN'),
  ('Larnaca International Airport (LCA)', 'Larnaka Uluslararası Havalimanı', 'airport', 'LCA'),
  ('Paphos International Airport (PFO)', 'Baf Uluslararası Havalimanı', 'airport', 'PFO');

-- Insert city locations
INSERT INTO locations (name_en, name_tr, type) VALUES
  ('Nicosia', 'Lefkoşa (Nicosia)', 'city'),
  ('Kyrenia', 'Girne (Kyrenia)', 'city'),
  ('Famagusta', 'Gazimağusa (Famagusta)', 'city'),
  ('Trikomo', 'İskele (Trikomo)', 'city'),
  ('Morphou', 'Güzelyurt (Morphou)', 'city'),
  ('Lefke', 'Lefke', 'city'),
  ('Alsancak', 'Alsancak', 'city'),
  ('Lapta', 'Lapta', 'city'),
  ('Tatlisu', 'Tatlısu', 'city'),
  ('Mehmetçik', 'Mehmetçik', 'city'),
  ('Dipkarpaz', 'Dipkarpaz', 'city'),
  ('Yeni Erenköy', 'Yeni Erenköy', 'city'),
  ('Doğanköy', 'Doğanköy', 'city'),
  ('Zeytinlik', 'Zeytinlik', 'city');

-- Function to get location ID by English name
CREATE OR REPLACE FUNCTION get_location_id(location_name TEXT)
RETURNS INTEGER AS $$
DECLARE
    location_id INTEGER;
BEGIN
    SELECT id INTO location_id 
    FROM locations 
    WHERE name_en = location_name OR name_tr = location_name;
    
    RETURN location_id;
END;
$$ LANGUAGE plpgsql;

-- Insert City to City pricing data
INSERT INTO pricing (from_location_id, to_location_id, transfer_type, price_eur, distance_km)
SELECT 
  get_location_id(CASE 
    WHEN data.from_location = 'Lefkoşa (Nicosia)' THEN 'Nicosia'
    WHEN data.from_location = 'Girne (Kyrenia)' THEN 'Kyrenia'
    WHEN data.from_location = 'Gazimağusa (Famagusta)' THEN 'Famagusta'
    WHEN data.from_location = 'İskele (Trikomo)' THEN 'Trikomo'
    WHEN data.from_location = 'Güzelyurt (Morphou)' THEN 'Morphou'
    ELSE data.from_location
  END) as from_id,
  get_location_id(CASE 
    WHEN data.to_location = 'Lefkoşa (Nicosia)' THEN 'Nicosia'
    WHEN data.to_location = 'Girne (Kyrenia)' THEN 'Kyrenia'
    WHEN data.to_location = 'Gazimağusa (Famagusta)' THEN 'Famagusta'
    WHEN data.to_location = 'İskele (Trikomo)' THEN 'Trikomo'
    WHEN data.to_location = 'Güzelyurt (Morphou)' THEN 'Morphou'
    ELSE data.to_location
  END) as to_id,
  'city-to-city'::text as transfer_type,
  data.price_eur,
  data.distance_km
FROM (VALUES
  ('Lefkoşa (Nicosia)', 'Girne (Kyrenia)', 20, 25),
  ('Lefkoşa (Nicosia)', 'Gazimağusa (Famagusta)', 45, 60),
  ('Lefkoşa (Nicosia)', 'İskele (Trikomo)', 55, 70),
  ('Lefkoşa (Nicosia)', 'Güzelyurt (Morphou)', 40, 50),
  ('Lefkoşa (Nicosia)', 'Lefke', 50, 65),
  ('Lefkoşa (Nicosia)', 'Alsancak', 25, 30),
  ('Lefkoşa (Nicosia)', 'Lapta', 25, 32),
  ('Lefkoşa (Nicosia)', 'Tatlisu', 40, 50),
  ('Lefkoşa (Nicosia)', 'Mehmetçik', 55, 75),
  ('Lefkoşa (Nicosia)', 'Dipkarpaz', 85, 110),
  ('Lefkoşa (Nicosia)', 'Yeni Erenköy', 70, 95),
  ('Lefkoşa (Nicosia)', 'Doğanköy', 25, 28),
  ('Lefkoşa (Nicosia)', 'Zeytinlik', 20, 27),
  ('Girne (Kyrenia)', 'Gazimağusa (Famagusta)', 75, 102),
  ('Girne (Kyrenia)', 'İskele (Trikomo)', 55, 70),
  ('Girne (Kyrenia)', 'Güzelyurt (Morphou)', 60, 76),
  ('Girne (Kyrenia)', 'Lefke', 20, 27),
  ('Girne (Kyrenia)', 'Alsancak', 60, 78),
  ('Girne (Kyrenia)', 'Lapta', 70, 95),
  ('Girne (Kyrenia)', 'Tatlisu', 70, 90),
  ('Girne (Kyrenia)', 'Mehmetçik', 45, 58),
  ('Girne (Kyrenia)', 'Dipkarpaz', 90, 117),
  ('Girne (Kyrenia)', 'Yeni Erenköy', 70, 95),
  ('Girne (Kyrenia)', 'Doğanköy', 70, 94),
  ('Girne (Kyrenia)', 'Zeytinlik', 60, 76),
  ('Gazimağusa (Famagusta)', 'İskele (Trikomo)', 85, 111),
  ('Gazimağusa (Famagusta)', 'Güzelyurt (Morphou)', 30, 40),
  ('Gazimağusa (Famagusta)', 'Lefke', 80, 105),
  ('Gazimağusa (Famagusta)', 'Alsancak', 25, 31),
  ('Gazimağusa (Famagusta)', 'Lapta', 40, 52),
  ('Gazimağusa (Famagusta)', 'Tatlisu', 80, 106),
  ('Gazimağusa (Famagusta)', 'Mehmetçik', 90, 120),
  ('Gazimağusa (Famagusta)', 'Dipkarpaz', 45, 59),
  ('Gazimağusa (Famagusta)', 'Yeni Erenköy', 70, 95),
  ('Gazimağusa (Famagusta)', 'Doğanköy', 55, 72),
  ('Gazimağusa (Famagusta)', 'Zeytinlik', 60, 79)
) AS data(from_location, to_location, price_eur, distance_km)
WHERE get_location_id(CASE 
    WHEN data.from_location = 'Lefkoşa (Nicosia)' THEN 'Nicosia'
    WHEN data.from_location = 'Girne (Kyrenia)' THEN 'Kyrenia'
    WHEN data.from_location = 'Gazimağusa (Famagusta)' THEN 'Famagusta'
    WHEN data.from_location = 'İskele (Trikomo)' THEN 'Trikomo'
    WHEN data.from_location = 'Güzelyurt (Morphou)' THEN 'Morphou'
    ELSE data.from_location
  END) IS NOT NULL
  AND get_location_id(CASE 
    WHEN data.to_location = 'Lefkoşa (Nicosia)' THEN 'Nicosia'
    WHEN data.to_location = 'Girne (Kyrenia)' THEN 'Kyrenia'
    WHEN data.to_location = 'Gazimağusa (Famagusta)' THEN 'Famagusta'
    WHEN data.to_location = 'İskele (Trikomo)' THEN 'Trikomo'
    WHEN data.to_location = 'Güzelyurt (Morphou)' THEN 'Morphou'
    ELSE data.to_location
  END) IS NOT NULL;

-- Insert Airport Pickup pricing data
INSERT INTO pricing (from_location_id, to_location_id, transfer_type, price_eur, distance_km)
SELECT 
  get_location_id('Ercan International Airport (ECN)') as from_id,
  get_location_id(CASE 
    WHEN data.to_location = 'Lefkoşa (Nicosia)' THEN 'Nicosia'
    WHEN data.to_location = 'Girne (Kyrenia)' THEN 'Kyrenia'
    WHEN data.to_location = 'Gazimağusa (Famagusta)' THEN 'Famagusta'
    WHEN data.to_location = 'İskele (Trikomo)' THEN 'Trikomo'
    WHEN data.to_location = 'Güzelyurt (Morphou)' THEN 'Morphou'
    ELSE data.to_location
  END) as to_id,
  'airport-pickup'::text as transfer_type,
  data.price_eur,
  data.distance_km
FROM (VALUES
  ('Lefkoşa (Nicosia)', 25, 23),
  ('Girne (Kyrenia)', 50, 44),
  ('Gazimağusa (Famagusta)', 50, 45),
  ('İskele (Trikomo)', 65, 60),
  ('Güzelyurt (Morphou)', 70, 65),
  ('Lefke', 95, 90),
  ('Alsancak', 110, 107),
  ('Lapta', 60, 55),
  ('Tatlisu', 30, 26),
  ('Mehmetçik', 30, 27),
  ('Dipkarpaz', 120, 114),
  ('Yeni Erenköy', 105, 100),
  ('Doğanköy', 50, 47),
  ('Zeytinlik', 95, 94)
) AS data(to_location, price_eur, distance_km)
WHERE get_location_id(CASE 
    WHEN data.to_location = 'Lefkoşa (Nicosia)' THEN 'Nicosia'
    WHEN data.to_location = 'Girne (Kyrenia)' THEN 'Kyrenia'
    WHEN data.to_location = 'Gazimağusa (Famagusta)' THEN 'Famagusta'
    WHEN data.to_location = 'İskele (Trikomo)' THEN 'Trikomo'
    WHEN data.to_location = 'Güzelyurt (Morphou)' THEN 'Morphou'
    ELSE data.to_location
  END) IS NOT NULL;

-- Insert Airport Drop-off pricing data (same as pickup but reversed)
INSERT INTO pricing (from_location_id, to_location_id, transfer_type, price_eur, distance_km)
SELECT 
  get_location_id(CASE 
    WHEN data.from_location = 'Lefkoşa (Nicosia)' THEN 'Nicosia'
    WHEN data.from_location = 'Girne (Kyrenia)' THEN 'Kyrenia'
    WHEN data.from_location = 'Gazimağusa (Famagusta)' THEN 'Famagusta'
    WHEN data.from_location = 'İskele (Trikomo)' THEN 'Trikomo'
    WHEN data.from_location = 'Güzelyurt (Morphou)' THEN 'Morphou'
    ELSE data.from_location
  END) as from_id,
  get_location_id('Ercan International Airport (ECN)') as to_id,
  'airport-dropoff'::text as transfer_type,
  data.price_eur,
  data.distance_km
FROM (VALUES
  ('Lefkoşa (Nicosia)', 25, 23),
  ('Girne (Kyrenia)', 50, 44),
  ('Gazimağusa (Famagusta)', 50, 45),
  ('İskele (Trikomo)', 65, 60),
  ('Güzelyurt (Morphou)', 70, 65),
  ('Lefke', 95, 90),
  ('Alsancak', 45, 42),
  ('Lapta', 60, 55),
  ('Tatlisu', 95, 94),
  ('Mehmetçik', 85, 76),
  ('Dipkarpaz', 65, 60),
  ('Yeni Erenköy', 105, 100),
  ('Doğanköy', 70, 62),
  ('Zeytinlik', 65, 59)
) AS data(from_location, price_eur, distance_km)
WHERE get_location_id(CASE 
    WHEN data.from_location = 'Lefkoşa (Nicosia)' THEN 'Nicosia'
    WHEN data.from_location = 'Girne (Kyrenia)' THEN 'Kyrenia'
    WHEN data.from_location = 'Gazimağusa (Famagusta)' THEN 'Famagusta'
    WHEN data.from_location = 'İskele (Trikomo)' THEN 'Trikomo'
    WHEN data.from_location = 'Güzelyurt (Morphou)' THEN 'Morphou'
    ELSE data.from_location
  END) IS NOT NULL;

-- Insert Larnaca Airport pricing data
INSERT INTO pricing (from_location_id, to_location_id, transfer_type, price_eur, distance_km)
SELECT 
  get_location_id('Larnaca International Airport (LCA)') as from_id,
  get_location_id(CASE 
    WHEN data.to_location = 'Lefkoşa (Nicosia)' THEN 'Nicosia'
    WHEN data.to_location = 'Girne (Kyrenia)' THEN 'Kyrenia'
    WHEN data.to_location = 'Gazimağusa (Famagusta)' THEN 'Famagusta'
    WHEN data.to_location = 'İskele (Trikomo)' THEN 'Trikomo'
    WHEN data.to_location = 'Güzelyurt (Morphou)' THEN 'Morphou'
    ELSE data.to_location
  END) as to_id,
  'airport-pickup'::text as transfer_type,
  data.price_eur,
  data.distance_km
FROM (VALUES
  ('Lefkoşa (Nicosia)', 60, 55),
  ('Girne (Kyrenia)', 90, 84),
  ('Gazimağusa (Famagusta)', 35, 30),
  ('İskele (Trikomo)', 95, 92),
  ('Güzelyurt (Morphou)', 90, 85),
  ('Lefke', 100, 96),
  ('Alsancak', 95, 90),
  ('Lapta', 70, 65),
  ('Tatlisu', 70, 65),
  ('Mehmetçik', 60, 55),
  ('Dipkarpaz', 110, 108),
  ('Yeni Erenköy', 90, 82),
  ('Doğanköy', 30, 28),
  ('Zeytinlik', 65, 59)
) AS data(to_location, price_eur, distance_km)
WHERE get_location_id(CASE 
    WHEN data.to_location = 'Lefkoşa (Nicosia)' THEN 'Nicosia'
    WHEN data.to_location = 'Girne (Kyrenia)' THEN 'Kyrenia'
    WHEN data.to_location = 'Gazimağusa (Famagusta)' THEN 'Famagusta'
    WHEN data.to_location = 'İskele (Trikomo)' THEN 'Trikomo'
    WHEN data.to_location = 'Güzelyurt (Morphou)' THEN 'Morphou'
    ELSE data.to_location
  END) IS NOT NULL;

-- Insert Paphos Airport pricing data
INSERT INTO pricing (from_location_id, to_location_id, transfer_type, price_eur, distance_km)
SELECT 
  get_location_id('Paphos International Airport (PFO)') as from_id,
  get_location_id(CASE 
    WHEN data.to_location = 'Lefkoşa (Nicosia)' THEN 'Nicosia'
    WHEN data.to_location = 'Girne (Kyrenia)' THEN 'Kyrenia'
    WHEN data.to_location = 'Gazimağusa (Famagusta)' THEN 'Famagusta'
    WHEN data.to_location = 'İskele (Trikomo)' THEN 'Trikomo'
    WHEN data.to_location = 'Güzelyurt (Morphou)' THEN 'Morphou'
    ELSE data.to_location
  END) as to_id,
  'airport-pickup'::text as transfer_type,
  data.price_eur,
  data.distance_km
FROM (VALUES
  ('Lefkoşa (Nicosia)', 150, 145),
  ('Girne (Kyrenia)', 115, 112),
  ('Gazimağusa (Famagusta)', 90, 83),
  ('İskele (Trikomo)', 110, 105),
  ('Güzelyurt (Morphou)', 55, 48),
  ('Lefke', 90, 85),
  ('Alsancak', 65, 60),
  ('Lapta', 65, 57),
  ('Tatlisu', 55, 51),
  ('Mehmetçik', 40, 37),
  ('Dipkarpaz', 110, 106),
  ('Yeni Erenköy', 55, 52),
  ('Doğanköy', 95, 92),
  ('Zeytinlik', 80, 75)
) AS data(to_location, price_eur, distance_km)
WHERE get_location_id(CASE 
    WHEN data.to_location = 'Lefkoşa (Nicosia)' THEN 'Nicosia'
    WHEN data.to_location = 'Girne (Kyrenia)' THEN 'Kyrenia'
    WHEN data.to_location = 'Gazimağusa (Famagusta)' THEN 'Famagusta'
    WHEN data.to_location = 'İskele (Trikomo)' THEN 'Trikomo'
    WHEN data.to_location = 'Güzelyurt (Morphou)' THEN 'Morphou'
    ELSE data.to_location
  END) IS NOT NULL;

-- Add corresponding drop-off routes for all airports (avoiding duplicates)
INSERT INTO pricing (from_location_id, to_location_id, transfer_type, price_eur, distance_km)
SELECT to_location_id, from_location_id, 'airport-dropoff', price_eur, distance_km
FROM pricing p1
WHERE transfer_type = 'airport-pickup'
AND NOT EXISTS (
  SELECT 1 FROM pricing p2 
  WHERE p2.from_location_id = p1.to_location_id 
  AND p2.to_location_id = p1.from_location_id 
  AND p2.transfer_type = 'airport-dropoff'
);

-- Function to calculate vehicle count based on passenger count
CREATE OR REPLACE FUNCTION calculate_vehicle_count(passenger_count INTEGER)
RETURNS INTEGER AS $$
BEGIN
    RETURN CASE 
        WHEN passenger_count <= 4 THEN 1
        ELSE CEIL(passenger_count::DECIMAL / 4)
    END;
END;
$$ LANGUAGE plpgsql;

-- Function to generate booking ID
CREATE OR REPLACE FUNCTION generate_booking_id()
RETURNS TEXT AS $$
DECLARE
    new_id TEXT;
    counter INTEGER;
BEGIN
    SELECT COALESCE(MAX(CAST(SUBSTRING(booking_id FROM 'BK(\d+)') AS INTEGER)), 0) + 1
    INTO counter
    FROM bookings
    WHERE booking_id LIKE 'BK%';
    
    new_id := 'BK' || LPAD(counter::TEXT, 10, '0');
    
    RETURN new_id;
END;
$$ LANGUAGE plpgsql;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Function to track booking status changes
CREATE OR REPLACE FUNCTION track_booking_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO booking_status_history (booking_id, old_status, new_status, changed_by, notes)
        VALUES (NEW.id, OLD.status, NEW.status, 'system', 'Status changed via update');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_locations_updated_at BEFORE UPDATE ON locations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pricing_updated_at BEFORE UPDATE ON pricing FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_drivers_updated_at BEFORE UPDATE ON drivers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_vehicles_updated_at BEFORE UPDATE ON vehicles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create trigger for booking status tracking
CREATE TRIGGER track_booking_status_changes AFTER UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION track_booking_status_change();

-- Insert some sample drivers
INSERT INTO drivers (full_name, phone, email, license_number, years_experience, languages, service_areas) VALUES
  ('Mehmet Öz', '+90 533 123 4567', 'mehmet@citytransfer.com', 'TC-TAXI-2024-001', 8, ARRAY['tr', 'en'], ARRAY['Nicosia', 'Kyrenia', 'Famagusta']),
  ('Maria Georgiou', '+357 99 123 456', 'maria@citytransfer.com', 'CY-TAXI-2024-002', 5, ARRAY['gr', 'en'], ARRAY['Larnaca', 'Nicosia', 'Paphos']),
  ('John Smith', '+44 7700 123456', 'john@citytransfer.com', 'UK-TAXI-2024-003', 12, ARRAY['en'], ARRAY['All Areas']);

-- Insert sample vehicles
INSERT INTO vehicles (driver_id, brand_model, license_plate, seat_count, has_ac, vehicle_type) VALUES
  (1, 'Mercedes E-Class', 'TC-1234', 4, true, 'sedan'),
  (2, 'BMW X5', 'CY-5678', 7, true, 'suv'),
  (3, 'Mercedes V-Class', 'UK-9012', 8, true, 'van');

-- Create view for easy booking queries with location names
CREATE VIEW booking_details AS
SELECT 
  b.*,
  fl.name_en as from_location_name,
  fl.name_tr as from_location_name_tr,
  tl.name_en as to_location_name,
  tl.name_tr as to_location_name_tr,
  d.full_name as driver_name,
  d.phone as driver_phone,
  v.brand_model as vehicle_info,
  v.license_plate as vehicle_plate
FROM bookings b
LEFT JOIN locations fl ON b.from_location_id = fl.id
LEFT JOIN locations tl ON b.to_location_id = tl.id
LEFT JOIN drivers d ON b.assigned_driver_id = d.id
LEFT JOIN vehicles v ON b.assigned_vehicle_id = v.id;

-- Grant necessary permissions
GRANT SELECT ON locations TO anon, authenticated;
GRANT SELECT ON pricing TO anon, authenticated;
GRANT INSERT, SELECT ON bookings TO anon, authenticated;
GRANT SELECT ON booking_details TO anon, authenticated; 