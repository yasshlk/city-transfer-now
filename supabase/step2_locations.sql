-- STEP 2: Insert locations data
-- Run this after step 1 completes successfully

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

-- Verify locations were inserted
SELECT COUNT(*) as total_locations, 
       COUNT(CASE WHEN type = 'airport' THEN 1 END) as airports,
       COUNT(CASE WHEN type = 'city' THEN 1 END) as cities
FROM locations; 