-- Create locations table
CREATE TABLE locations (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('airport', 'city')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create pricing table
CREATE TABLE pricing (
  id SERIAL PRIMARY KEY,
  from_location_id INTEGER NOT NULL REFERENCES locations(id),
  to_location_id INTEGER NOT NULL REFERENCES locations(id),
  transfer_type TEXT NOT NULL CHECK (transfer_type IN ('airport-pickup', 'airport-dropoff', 'city-to-city')),
  price_eur DECIMAL(10,2) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(from_location_id, to_location_id, transfer_type)
);

-- Create indexes for better performance
CREATE INDEX idx_pricing_from_location ON pricing(from_location_id);
CREATE INDEX idx_pricing_to_location ON pricing(to_location_id);
CREATE INDEX idx_pricing_active ON pricing(is_active);
CREATE INDEX idx_locations_type ON locations(type);

-- Enable Row Level Security
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing ENABLE ROW LEVEL SECURITY;

-- Create policies (allow read access for all, admin only for write)
CREATE POLICY "Allow read access to locations" ON locations FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow read access to pricing" ON pricing FOR SELECT TO anon, authenticated USING (is_active = true);

-- Insert locations data
INSERT INTO locations (name, type) VALUES
  -- Airports
  ('Larnaca Airport', 'airport'),
  ('Ercan Airport', 'airport'),
  ('Paphos Airport', 'airport'),
  -- Cities
  ('Famagusta', 'city'),
  ('Kyrenia', 'city'),
  ('Nicosia', 'city'),
  ('Limassol', 'city'),
  ('Paphos', 'city'),
  ('Ayia Napa', 'city');

-- Insert pricing data
INSERT INTO pricing (from_location_id, to_location_id, transfer_type, price_eur) VALUES
  -- Larnaca Airport routes
  ((SELECT id FROM locations WHERE name = 'Larnaca Airport'), (SELECT id FROM locations WHERE name = 'Famagusta'), 'airport-pickup', 80.00),
  ((SELECT id FROM locations WHERE name = 'Famagusta'), (SELECT id FROM locations WHERE name = 'Larnaca Airport'), 'airport-dropoff', 80.00),
  ((SELECT id FROM locations WHERE name = 'Larnaca Airport'), (SELECT id FROM locations WHERE name = 'Kyrenia'), 'airport-pickup', 85.00),
  ((SELECT id FROM locations WHERE name = 'Kyrenia'), (SELECT id FROM locations WHERE name = 'Larnaca Airport'), 'airport-dropoff', 85.00),
  ((SELECT id FROM locations WHERE name = 'Larnaca Airport'), (SELECT id FROM locations WHERE name = 'Nicosia'), 'airport-pickup', 50.00),
  ((SELECT id FROM locations WHERE name = 'Nicosia'), (SELECT id FROM locations WHERE name = 'Larnaca Airport'), 'airport-dropoff', 50.00),
  ((SELECT id FROM locations WHERE name = 'Larnaca Airport'), (SELECT id FROM locations WHERE name = 'Limassol'), 'airport-pickup', 65.00),
  ((SELECT id FROM locations WHERE name = 'Limassol'), (SELECT id FROM locations WHERE name = 'Larnaca Airport'), 'airport-dropoff', 65.00),
  ((SELECT id FROM locations WHERE name = 'Larnaca Airport'), (SELECT id FROM locations WHERE name = 'Ayia Napa'), 'airport-pickup', 45.00),
  ((SELECT id FROM locations WHERE name = 'Ayia Napa'), (SELECT id FROM locations WHERE name = 'Larnaca Airport'), 'airport-dropoff', 45.00),
  
  -- Ercan Airport routes
  ((SELECT id FROM locations WHERE name = 'Ercan Airport'), (SELECT id FROM locations WHERE name = 'Famagusta'), 'airport-pickup', 45.00),
  ((SELECT id FROM locations WHERE name = 'Famagusta'), (SELECT id FROM locations WHERE name = 'Ercan Airport'), 'airport-dropoff', 45.00),
  ((SELECT id FROM locations WHERE name = 'Ercan Airport'), (SELECT id FROM locations WHERE name = 'Kyrenia'), 'airport-pickup', 40.00),
  ((SELECT id FROM locations WHERE name = 'Kyrenia'), (SELECT id FROM locations WHERE name = 'Ercan Airport'), 'airport-dropoff', 40.00),
  ((SELECT id FROM locations WHERE name = 'Ercan Airport'), (SELECT id FROM locations WHERE name = 'Nicosia'), 'airport-pickup', 30.00),
  ((SELECT id FROM locations WHERE name = 'Nicosia'), (SELECT id FROM locations WHERE name = 'Ercan Airport'), 'airport-dropoff', 30.00),
  ((SELECT id FROM locations WHERE name = 'Ercan Airport'), (SELECT id FROM locations WHERE name = 'Limassol'), 'airport-pickup', 95.00),
  ((SELECT id FROM locations WHERE name = 'Limassol'), (SELECT id FROM locations WHERE name = 'Ercan Airport'), 'airport-dropoff', 95.00),
  
  -- Paphos Airport routes
  ((SELECT id FROM locations WHERE name = 'Paphos Airport'), (SELECT id FROM locations WHERE name = 'Limassol'), 'airport-pickup', 55.00),
  ((SELECT id FROM locations WHERE name = 'Limassol'), (SELECT id FROM locations WHERE name = 'Paphos Airport'), 'airport-dropoff', 55.00),
  ((SELECT id FROM locations WHERE name = 'Paphos Airport'), (SELECT id FROM locations WHERE name = 'Famagusta'), 'airport-pickup', 160.00),
  ((SELECT id FROM locations WHERE name = 'Famagusta'), (SELECT id FROM locations WHERE name = 'Paphos Airport'), 'airport-dropoff', 160.00),
  
  -- City to City routes
  ((SELECT id FROM locations WHERE name = 'Famagusta'), (SELECT id FROM locations WHERE name = 'Kyrenia'), 'city-to-city', 65.00),
  ((SELECT id FROM locations WHERE name = 'Kyrenia'), (SELECT id FROM locations WHERE name = 'Famagusta'), 'city-to-city', 65.00),
  ((SELECT id FROM locations WHERE name = 'Famagusta'), (SELECT id FROM locations WHERE name = 'Nicosia'), 'city-to-city', 55.00),
  ((SELECT id FROM locations WHERE name = 'Nicosia'), (SELECT id FROM locations WHERE name = 'Famagusta'), 'city-to-city', 55.00),
  ((SELECT id FROM locations WHERE name = 'Kyrenia'), (SELECT id FROM locations WHERE name = 'Nicosia'), 'city-to-city', 35.00),
  ((SELECT id FROM locations WHERE name = 'Nicosia'), (SELECT id FROM locations WHERE name = 'Kyrenia'), 'city-to-city', 35.00),
  ((SELECT id FROM locations WHERE name = 'Ayia Napa'), (SELECT id FROM locations WHERE name = 'Famagusta'), 'city-to-city', 35.00),
  ((SELECT id FROM locations WHERE name = 'Famagusta'), (SELECT id FROM locations WHERE name = 'Ayia Napa'), 'city-to-city', 35.00),
  ((SELECT id FROM locations WHERE name = 'Limassol'), (SELECT id FROM locations WHERE name = 'Nicosia'), 'city-to-city', 65.00),
  ((SELECT id FROM locations WHERE name = 'Nicosia'), (SELECT id FROM locations WHERE name = 'Limassol'), 'city-to-city', 65.00),
  ((SELECT id FROM locations WHERE name = 'Limassol'), (SELECT id FROM locations WHERE name = 'Famagusta'), 'city-to-city', 120.00),
  ((SELECT id FROM locations WHERE name = 'Famagusta'), (SELECT id FROM locations WHERE name = 'Limassol'), 'city-to-city', 120.00),
  ((SELECT id FROM locations WHERE name = 'Kyrenia'), (SELECT id FROM locations WHERE name = 'Limassol'), 'city-to-city', 130.00),
  ((SELECT id FROM locations WHERE name = 'Limassol'), (SELECT id FROM locations WHERE name = 'Kyrenia'), 'city-to-city', 130.00),
  ((SELECT id FROM locations WHERE name = 'Paphos'), (SELECT id FROM locations WHERE name = 'Famagusta'), 'city-to-city', 160.00),
  ((SELECT id FROM locations WHERE name = 'Famagusta'), (SELECT id FROM locations WHERE name = 'Paphos'), 'city-to-city', 160.00),
  ((SELECT id FROM locations WHERE name = 'Paphos'), (SELECT id FROM locations WHERE name = 'Kyrenia'), 'city-to-city', 175.00),
  ((SELECT id FROM locations WHERE name = 'Kyrenia'), (SELECT id FROM locations WHERE name = 'Paphos'), 'city-to-city', 175.00);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_locations_updated_at BEFORE UPDATE ON locations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pricing_updated_at BEFORE UPDATE ON pricing FOR EACH ROW EXECUTE FUNCTION update_updated_at_column(); 