-- STEP 1: Create locations table (run this first)
CREATE TABLE IF NOT EXISTS locations (
  id SERIAL PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_tr TEXT,
  type TEXT NOT NULL CHECK (type IN ('airport', 'city')),
  code TEXT UNIQUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- STEP 2: Insert locations (run after step 1)
INSERT INTO locations (name_en, name_tr, type, code) VALUES
  ('Ercan International Airport (ECN)', 'Ercan Uluslararası Havalimanı', 'airport', 'ECN'),
  ('Larnaca International Airport (LCA)', 'Larnaka Uluslararası Havalimanı', 'airport', 'LCA'),
  ('Paphos International Airport (PFO)', 'Baf Uluslararası Havalimanı', 'airport', 'PFO'),
  ('Nicosia', 'Lefkoşa (Nicosia)', 'city', NULL),
  ('Kyrenia', 'Girne (Kyrenia)', 'city', NULL),
  ('Famagusta', 'Gazimağusa (Famagusta)', 'city', NULL)
ON CONFLICT (code) DO NOTHING; 