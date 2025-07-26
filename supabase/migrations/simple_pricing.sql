-- STEP 3: Create pricing table (run this after locations are created)
CREATE TABLE IF NOT EXISTS pricing (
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

-- STEP 4: Insert basic pricing (run after step 3)
INSERT INTO pricing (from_location_id, to_location_id, transfer_type, price_eur, distance_km) VALUES
  -- Ercan Airport to cities
  (1, 4, 'airport-pickup', 25, 23), -- Ercan to Nicosia
  (1, 5, 'airport-pickup', 50, 44), -- Ercan to Kyrenia  
  (1, 6, 'airport-pickup', 50, 45), -- Ercan to Famagusta
  
  -- Cities to Ercan Airport
  (4, 1, 'airport-dropoff', 25, 23), -- Nicosia to Ercan
  (5, 1, 'airport-dropoff', 50, 44), -- Kyrenia to Ercan
  (6, 1, 'airport-dropoff', 50, 45), -- Famagusta to Ercan
  
  -- City to City
  (4, 5, 'city-to-city', 20, 25), -- Nicosia to Kyrenia
  (5, 4, 'city-to-city', 20, 25), -- Kyrenia to Nicosia
  (4, 6, 'city-to-city', 45, 60), -- Nicosia to Famagusta
  (6, 4, 'city-to-city', 45, 60)  -- Famagusta to Nicosia
ON CONFLICT (from_location_id, to_location_id, transfer_type) DO NOTHING; 