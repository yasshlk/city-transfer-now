-- STEP 1: Create all tables
-- Run this first in Supabase SQL editor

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