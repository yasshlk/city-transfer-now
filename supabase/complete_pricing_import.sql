-- Complete Pricing Data Import
-- Generated from JSON data with all 266 routes
-- Run this in Supabase SQL Editor

-- Helper function to get location ID by name
CREATE OR REPLACE FUNCTION get_location_id_flexible(location_name TEXT)
RETURNS INTEGER AS $$
DECLARE
    loc_id INTEGER;
BEGIN
    -- Try exact match on English name first
    SELECT id INTO loc_id FROM locations WHERE name_en = location_name;
    IF loc_id IS NOT NULL THEN
        RETURN loc_id;
    END IF;
    
    -- Try exact match on Turkish name  
    SELECT id INTO loc_id FROM locations WHERE name_tr = location_name;
    IF loc_id IS NOT NULL THEN
        RETURN loc_id;
    END IF;
    
    -- Try partial matches
    SELECT id INTO loc_id FROM locations 
    WHERE name_en ILIKE '%' || TRIM(SPLIT_PART(location_name, '(', 1)) || '%'
       OR name_tr ILIKE '%' || TRIM(SPLIT_PART(location_name, '(', 1)) || '%';
    
    IF loc_id IS NOT NULL THEN
        RETURN loc_id;
    END IF;
    
    -- If still not found, log error
    RAISE NOTICE 'Could not find location: %', location_name;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;


-- Insert missing locations (skip if they already exist)
-- Most locations already exist, we'll add only the new ones individually

INSERT INTO locations (name_en, name_tr, type, code, is_active) 
SELECT 'Alsancak', 'Alsancak', 'city', NULL, true
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name_en = 'Alsancak');

INSERT INTO locations (name_en, name_tr, type, code, is_active) 
SELECT 'Dipkarpaz', 'Dipkarpaz', 'city', NULL, true
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name_en = 'Dipkarpaz');

INSERT INTO locations (name_en, name_tr, type, code, is_active) 
SELECT 'Doğanköy', 'Doğanköy', 'city', NULL, true
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name_en = 'Doğanköy');

INSERT INTO locations (name_en, name_tr, type, code, is_active) 
SELECT 'Güzelyurt', 'Güzelyurt (Morphou)', 'city', NULL, true
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name_en = 'Güzelyurt');

INSERT INTO locations (name_en, name_tr, type, code, is_active) 
SELECT 'Lapta', 'Lapta', 'city', NULL, true
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name_en = 'Lapta');

INSERT INTO locations (name_en, name_tr, type, code, is_active) 
SELECT 'Lefke', 'Lefke', 'city', NULL, true
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name_en = 'Lefke');

INSERT INTO locations (name_en, name_tr, type, code, is_active) 
SELECT 'Mehmetçik', 'Mehmetçik', 'city', NULL, true
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name_en = 'Mehmetçik');

INSERT INTO locations (name_en, name_tr, type, code, is_active) 
SELECT 'Tatlisu', 'Tatlisu', 'city', NULL, true
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name_en = 'Tatlisu');

INSERT INTO locations (name_en, name_tr, type, code, is_active) 
SELECT 'Yeni Erenköy', 'Yeni Erenköy', 'city', NULL, true
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name_en = 'Yeni Erenköy');

INSERT INTO locations (name_en, name_tr, type, code, is_active) 
SELECT 'Zeytinlik', 'Zeytinlik', 'city', NULL, true
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name_en = 'Zeytinlik');

INSERT INTO locations (name_en, name_tr, type, code, is_active) 
SELECT 'İskele', 'İskele (Trikomo)', 'city', NULL, true
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name_en = 'İskele');


-- Insert all pricing routes
-- Clear existing data first
DELETE FROM pricing;

INSERT INTO pricing (from_location_id, to_location_id, transfer_type, price_eur, distance_km, is_active) VALUES
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Kyrenia'), 'city-to-city', 20.00, 25, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Famagusta'), 'city-to-city', 45.00, 60, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('İskele'), 'city-to-city', 55.00, 70, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Güzelyurt'), 'city-to-city', 40.00, 50, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Lefke'), 'city-to-city', 50.00, 65, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Alsancak'), 'city-to-city', 25.00, 30, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Lapta'), 'city-to-city', 25.00, 32, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Tatlisu'), 'city-to-city', 40.00, 50, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Mehmetçik'), 'city-to-city', 55.00, 75, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Dipkarpaz'), 'city-to-city', 85.00, 110, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Yeni Erenköy'), 'city-to-city', 70.00, 95, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Doğanköy'), 'city-to-city', 25.00, 28, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Zeytinlik'), 'city-to-city', 20.00, 27, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Nicosia'), 'city-to-city', 20.00, 25, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Famagusta'), 'city-to-city', 75.00, 102, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('İskele'), 'city-to-city', 55.00, 70, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Güzelyurt'), 'city-to-city', 60.00, 76, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Lefke'), 'city-to-city', 20.00, 27, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Alsancak'), 'city-to-city', 60.00, 78, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Lapta'), 'city-to-city', 70.00, 95, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Tatlisu'), 'city-to-city', 70.00, 90, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Mehmetçik'), 'city-to-city', 45.00, 58, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Dipkarpaz'), 'city-to-city', 90.00, 117, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Yeni Erenköy'), 'city-to-city', 70.00, 95, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Doğanköy'), 'city-to-city', 70.00, 94, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Zeytinlik'), 'city-to-city', 60.00, 76, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Nicosia'), 'city-to-city', 45.00, 60, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Kyrenia'), 'city-to-city', 75.00, 101, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('İskele'), 'city-to-city', 85.00, 111, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Güzelyurt'), 'city-to-city', 30.00, 40, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Lefke'), 'city-to-city', 80.00, 105, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Alsancak'), 'city-to-city', 25.00, 31, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Lapta'), 'city-to-city', 40.00, 52, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Tatlisu'), 'city-to-city', 80.00, 106, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Mehmetçik'), 'city-to-city', 90.00, 120, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Dipkarpaz'), 'city-to-city', 45.00, 59, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Yeni Erenköy'), 'city-to-city', 70.00, 95, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Doğanköy'), 'city-to-city', 55.00, 72, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Zeytinlik'), 'city-to-city', 60.00, 79, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Nicosia'), 'city-to-city', 55.00, 70, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Kyrenia'), 'city-to-city', 25.00, 34, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Famagusta'), 'city-to-city', 35.00, 46, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Güzelyurt'), 'city-to-city', 70.00, 91, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Lefke'), 'city-to-city', 60.00, 78, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Alsancak'), 'city-to-city', 75.00, 101, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Lapta'), 'city-to-city', 70.00, 93, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Tatlisu'), 'city-to-city', 65.00, 83, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Mehmetçik'), 'city-to-city', 90.00, 117, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Dipkarpaz'), 'city-to-city', 25.00, 30, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Yeni Erenköy'), 'city-to-city', 40.00, 54, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Doğanköy'), 'city-to-city', 30.00, 38, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Zeytinlik'), 'city-to-city', 60.00, 79, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Nicosia'), 'city-to-city', 40.00, 50, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Kyrenia'), 'city-to-city', 40.00, 49, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Famagusta'), 'city-to-city', 55.00, 74, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('İskele'), 'city-to-city', 45.00, 58, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Lefke'), 'city-to-city', 85.00, 112, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Alsancak'), 'city-to-city', 20.00, 26, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Lapta'), 'city-to-city', 40.00, 49, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Tatlisu'), 'city-to-city', 30.00, 38, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Mehmetçik'), 'city-to-city', 55.00, 72, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Dipkarpaz'), 'city-to-city', 65.00, 87, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Yeni Erenköy'), 'city-to-city', 75.00, 97, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Doğanköy'), 'city-to-city', 60.00, 80, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Zeytinlik'), 'city-to-city', 80.00, 109, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Nicosia'), 'city-to-city', 50.00, 65, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Kyrenia'), 'city-to-city', 55.00, 70, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Famagusta'), 'city-to-city', 75.00, 100, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('İskele'), 'city-to-city', 40.00, 51, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Güzelyurt'), 'city-to-city', 80.00, 103, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Alsancak'), 'city-to-city', 35.00, 45, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Lapta'), 'city-to-city', 55.00, 70, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Tatlisu'), 'city-to-city', 50.00, 68, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Mehmetçik'), 'city-to-city', 30.00, 38, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Dipkarpaz'), 'city-to-city', 40.00, 52, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Yeni Erenköy'), 'city-to-city', 30.00, 38, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Doğanköy'), 'city-to-city', 35.00, 48, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Zeytinlik'), 'city-to-city', 70.00, 94, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Nicosia'), 'city-to-city', 25.00, 30, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Kyrenia'), 'city-to-city', 85.00, 115, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Famagusta'), 'city-to-city', 50.00, 64, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('İskele'), 'city-to-city', 80.00, 106, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Güzelyurt'), 'city-to-city', 45.00, 56, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Lefke'), 'city-to-city', 85.00, 114, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Lapta'), 'city-to-city', 60.00, 79, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Tatlisu'), 'city-to-city', 70.00, 90, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Mehmetçik'), 'city-to-city', 35.00, 45, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Dipkarpaz'), 'city-to-city', 25.00, 33, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Yeni Erenköy'), 'city-to-city', 60.00, 82, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Doğanköy'), 'city-to-city', 25.00, 31, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Zeytinlik'), 'city-to-city', 85.00, 111, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Nicosia'), 'city-to-city', 25.00, 32, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Kyrenia'), 'city-to-city', 55.00, 74, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Famagusta'), 'city-to-city', 55.00, 72, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('İskele'), 'city-to-city', 85.00, 115, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Güzelyurt'), 'city-to-city', 25.00, 30, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Lefke'), 'city-to-city', 70.00, 91, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Alsancak'), 'city-to-city', 35.00, 45, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Tatlisu'), 'city-to-city', 35.00, 44, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Mehmetçik'), 'city-to-city', 55.00, 72, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Dipkarpaz'), 'city-to-city', 75.00, 100, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Yeni Erenköy'), 'city-to-city', 30.00, 39, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Doğanköy'), 'city-to-city', 35.00, 46, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Zeytinlik'), 'city-to-city', 90.00, 117, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Nicosia'), 'city-to-city', 40.00, 50, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Kyrenia'), 'city-to-city', 60.00, 76, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Famagusta'), 'city-to-city', 45.00, 61, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('İskele'), 'city-to-city', 70.00, 92, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Güzelyurt'), 'city-to-city', 80.00, 108, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Lefke'), 'city-to-city', 85.00, 115, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Alsancak'), 'city-to-city', 65.00, 88, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Lapta'), 'city-to-city', 80.00, 108, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Mehmetçik'), 'city-to-city', 45.00, 60, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Dipkarpaz'), 'city-to-city', 35.00, 48, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Yeni Erenköy'), 'city-to-city', 80.00, 109, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Doğanköy'), 'city-to-city', 85.00, 114, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Zeytinlik'), 'city-to-city', 30.00, 41, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Nicosia'), 'city-to-city', 55.00, 75, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Kyrenia'), 'city-to-city', 75.00, 102, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Famagusta'), 'city-to-city', 75.00, 100, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('İskele'), 'city-to-city', 75.00, 97, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Güzelyurt'), 'city-to-city', 45.00, 56, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Lefke'), 'city-to-city', 50.00, 63, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Alsancak'), 'city-to-city', 25.00, 29, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Lapta'), 'city-to-city', 65.00, 83, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Tatlisu'), 'city-to-city', 35.00, 48, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Dipkarpaz'), 'city-to-city', 30.00, 39, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Yeni Erenköy'), 'city-to-city', 90.00, 119, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Doğanköy'), 'city-to-city', 45.00, 58, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Zeytinlik'), 'city-to-city', 35.00, 42, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Nicosia'), 'city-to-city', 85.00, 110, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Kyrenia'), 'city-to-city', 80.00, 109, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Famagusta'), 'city-to-city', 70.00, 92, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('İskele'), 'city-to-city', 75.00, 99, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Güzelyurt'), 'city-to-city', 30.00, 39, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Lefke'), 'city-to-city', 40.00, 49, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Alsancak'), 'city-to-city', 30.00, 36, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Lapta'), 'city-to-city', 30.00, 35, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Tatlisu'), 'city-to-city', 20.00, 26, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Mehmetçik'), 'city-to-city', 80.00, 103, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Yeni Erenköy'), 'city-to-city', 35.00, 45, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Doğanköy'), 'city-to-city', 75.00, 101, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Zeytinlik'), 'city-to-city', 50.00, 64, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Nicosia'), 'city-to-city', 70.00, 95, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Kyrenia'), 'city-to-city', 45.00, 61, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Famagusta'), 'city-to-city', 55.00, 73, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('İskele'), 'city-to-city', 80.00, 104, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Güzelyurt'), 'city-to-city', 75.00, 101, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Lefke'), 'city-to-city', 85.00, 110, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Alsancak'), 'city-to-city', 45.00, 58, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Lapta'), 'city-to-city', 20.00, 27, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Tatlisu'), 'city-to-city', 90.00, 120, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Mehmetçik'), 'city-to-city', 35.00, 48, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Dipkarpaz'), 'city-to-city', 90.00, 120, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Doğanköy'), 'city-to-city', 80.00, 103, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Zeytinlik'), 'city-to-city', 50.00, 63, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Nicosia'), 'city-to-city', 25.00, 28, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Kyrenia'), 'city-to-city', 70.00, 93, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Famagusta'), 'city-to-city', 50.00, 65, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('İskele'), 'city-to-city', 25.00, 31, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Güzelyurt'), 'city-to-city', 40.00, 49, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Lefke'), 'city-to-city', 25.00, 34, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Alsancak'), 'city-to-city', 80.00, 109, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Lapta'), 'city-to-city', 25.00, 32, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Tatlisu'), 'city-to-city', 60.00, 80, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Mehmetçik'), 'city-to-city', 85.00, 114, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Dipkarpaz'), 'city-to-city', 25.00, 34, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Yeni Erenköy'), 'city-to-city', 55.00, 71, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Zeytinlik'), 'city-to-city', 25.00, 31, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Nicosia'), 'city-to-city', 20.00, 27, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Kyrenia'), 'city-to-city', 35.00, 42, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Famagusta'), 'city-to-city', 65.00, 83, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('İskele'), 'city-to-city', 85.00, 115, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Güzelyurt'), 'city-to-city', 80.00, 105, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Lefke'), 'city-to-city', 35.00, 48, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Alsancak'), 'city-to-city', 35.00, 45, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Lapta'), 'city-to-city', 70.00, 94, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Tatlisu'), 'city-to-city', 70.00, 94, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Mehmetçik'), 'city-to-city', 75.00, 99, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Dipkarpaz'), 'city-to-city', 70.00, 95, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Yeni Erenköy'), 'city-to-city', 40.00, 55, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Doğanköy'), 'city-to-city', 40.00, 49, true),
(get_location_id_flexible('Ercan International Airport (ECN)'), get_location_id_flexible('Nicosia'), 'airport-pickup', 25.00, 23, true),
(get_location_id_flexible('Ercan International Airport (ECN)'), get_location_id_flexible('Kyrenia'), 'airport-pickup', 50.00, 44, true),
(get_location_id_flexible('Ercan International Airport (ECN)'), get_location_id_flexible('Famagusta'), 'airport-pickup', 50.00, 45, true),
(get_location_id_flexible('Ercan International Airport (ECN)'), get_location_id_flexible('İskele'), 'airport-pickup', 65.00, 60, true),
(get_location_id_flexible('Ercan International Airport (ECN)'), get_location_id_flexible('Güzelyurt'), 'airport-pickup', 70.00, 65, true),
(get_location_id_flexible('Ercan International Airport (ECN)'), get_location_id_flexible('Lefke'), 'airport-pickup', 95.00, 90, true),
(get_location_id_flexible('Ercan International Airport (ECN)'), get_location_id_flexible('Alsancak'), 'airport-pickup', 110.00, 107, true),
(get_location_id_flexible('Ercan International Airport (ECN)'), get_location_id_flexible('Lapta'), 'airport-pickup', 60.00, 55, true),
(get_location_id_flexible('Ercan International Airport (ECN)'), get_location_id_flexible('Tatlisu'), 'airport-pickup', 30.00, 26, true),
(get_location_id_flexible('Ercan International Airport (ECN)'), get_location_id_flexible('Mehmetçik'), 'airport-pickup', 30.00, 27, true),
(get_location_id_flexible('Ercan International Airport (ECN)'), get_location_id_flexible('Dipkarpaz'), 'airport-pickup', 120.00, 114, true),
(get_location_id_flexible('Ercan International Airport (ECN)'), get_location_id_flexible('Yeni Erenköy'), 'airport-pickup', 105.00, 100, true),
(get_location_id_flexible('Ercan International Airport (ECN)'), get_location_id_flexible('Doğanköy'), 'airport-pickup', 50.00, 47, true),
(get_location_id_flexible('Ercan International Airport (ECN)'), get_location_id_flexible('Zeytinlik'), 'airport-pickup', 95.00, 94, true),
(get_location_id_flexible('Larnaca International Airport (LCA)'), get_location_id_flexible('Nicosia'), 'airport-pickup', 60.00, 55, true),
(get_location_id_flexible('Larnaca International Airport (LCA)'), get_location_id_flexible('Kyrenia'), 'airport-pickup', 90.00, 84, true),
(get_location_id_flexible('Larnaca International Airport (LCA)'), get_location_id_flexible('Famagusta'), 'airport-pickup', 35.00, 30, true),
(get_location_id_flexible('Larnaca International Airport (LCA)'), get_location_id_flexible('İskele'), 'airport-pickup', 95.00, 92, true),
(get_location_id_flexible('Larnaca International Airport (LCA)'), get_location_id_flexible('Güzelyurt'), 'airport-pickup', 90.00, 85, true),
(get_location_id_flexible('Larnaca International Airport (LCA)'), get_location_id_flexible('Lefke'), 'airport-pickup', 100.00, 96, true),
(get_location_id_flexible('Larnaca International Airport (LCA)'), get_location_id_flexible('Alsancak'), 'airport-pickup', 95.00, 90, true),
(get_location_id_flexible('Larnaca International Airport (LCA)'), get_location_id_flexible('Lapta'), 'airport-pickup', 70.00, 65, true),
(get_location_id_flexible('Larnaca International Airport (LCA)'), get_location_id_flexible('Tatlisu'), 'airport-pickup', 70.00, 65, true),
(get_location_id_flexible('Larnaca International Airport (LCA)'), get_location_id_flexible('Mehmetçik'), 'airport-pickup', 60.00, 55, true),
(get_location_id_flexible('Larnaca International Airport (LCA)'), get_location_id_flexible('Dipkarpaz'), 'airport-pickup', 110.00, 108, true),
(get_location_id_flexible('Larnaca International Airport (LCA)'), get_location_id_flexible('Yeni Erenköy'), 'airport-pickup', 90.00, 82, true),
(get_location_id_flexible('Larnaca International Airport (LCA)'), get_location_id_flexible('Doğanköy'), 'airport-pickup', 30.00, 28, true),
(get_location_id_flexible('Larnaca International Airport (LCA)'), get_location_id_flexible('Zeytinlik'), 'airport-pickup', 65.00, 59, true),
(get_location_id_flexible('Paphos International Airport (PFO)'), get_location_id_flexible('Nicosia'), 'airport-pickup', 150.00, 145, true),
(get_location_id_flexible('Paphos International Airport (PFO)'), get_location_id_flexible('Kyrenia'), 'airport-pickup', 115.00, 112, true),
(get_location_id_flexible('Paphos International Airport (PFO)'), get_location_id_flexible('Famagusta'), 'airport-pickup', 90.00, 83, true),
(get_location_id_flexible('Paphos International Airport (PFO)'), get_location_id_flexible('İskele'), 'airport-pickup', 110.00, 105, true),
(get_location_id_flexible('Paphos International Airport (PFO)'), get_location_id_flexible('Güzelyurt'), 'airport-pickup', 55.00, 48, true),
(get_location_id_flexible('Paphos International Airport (PFO)'), get_location_id_flexible('Lefke'), 'airport-pickup', 90.00, 85, true),
(get_location_id_flexible('Paphos International Airport (PFO)'), get_location_id_flexible('Alsancak'), 'airport-pickup', 65.00, 60, true),
(get_location_id_flexible('Paphos International Airport (PFO)'), get_location_id_flexible('Lapta'), 'airport-pickup', 65.00, 57, true),
(get_location_id_flexible('Paphos International Airport (PFO)'), get_location_id_flexible('Tatlisu'), 'airport-pickup', 55.00, 51, true),
(get_location_id_flexible('Paphos International Airport (PFO)'), get_location_id_flexible('Mehmetçik'), 'airport-pickup', 40.00, 37, true),
(get_location_id_flexible('Paphos International Airport (PFO)'), get_location_id_flexible('Dipkarpaz'), 'airport-pickup', 110.00, 106, true),
(get_location_id_flexible('Paphos International Airport (PFO)'), get_location_id_flexible('Yeni Erenköy'), 'airport-pickup', 55.00, 52, true),
(get_location_id_flexible('Paphos International Airport (PFO)'), get_location_id_flexible('Doğanköy'), 'airport-pickup', 95.00, 92, true),
(get_location_id_flexible('Paphos International Airport (PFO)'), get_location_id_flexible('Zeytinlik'), 'airport-pickup', 80.00, 75, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Ercan International Airport (ECN)'), 'airport-dropoff', 25.00, 23, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Ercan International Airport (ECN)'), 'airport-dropoff', 50.00, 44, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Ercan International Airport (ECN)'), 'airport-dropoff', 50.00, 45, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Ercan International Airport (ECN)'), 'airport-dropoff', 65.00, 60, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Ercan International Airport (ECN)'), 'airport-dropoff', 70.00, 65, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Ercan International Airport (ECN)'), 'airport-dropoff', 95.00, 90, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Ercan International Airport (ECN)'), 'airport-dropoff', 45.00, 42, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Ercan International Airport (ECN)'), 'airport-dropoff', 60.00, 55, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Ercan International Airport (ECN)'), 'airport-dropoff', 95.00, 94, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Ercan International Airport (ECN)'), 'airport-dropoff', 85.00, 76, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Ercan International Airport (ECN)'), 'airport-dropoff', 65.00, 60, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Ercan International Airport (ECN)'), 'airport-dropoff', 105.00, 100, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Ercan International Airport (ECN)'), 'airport-dropoff', 70.00, 62, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Ercan International Airport (ECN)'), 'airport-dropoff', 65.00, 59, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Larnaca International Airport (LCA)'), 'airport-dropoff', 60.00, 55, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Larnaca International Airport (LCA)'), 'airport-dropoff', 90.00, 84, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Larnaca International Airport (LCA)'), 'airport-dropoff', 50.00, 44, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Larnaca International Airport (LCA)'), 'airport-dropoff', 115.00, 109, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Larnaca International Airport (LCA)'), 'airport-dropoff', 70.00, 62, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Larnaca International Airport (LCA)'), 'airport-dropoff', 30.00, 25, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Larnaca International Airport (LCA)'), 'airport-dropoff', 90.00, 81, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Larnaca International Airport (LCA)'), 'airport-dropoff', 100.00, 95, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Larnaca International Airport (LCA)'), 'airport-dropoff', 105.00, 103, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Larnaca International Airport (LCA)'), 'airport-dropoff', 50.00, 44, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Larnaca International Airport (LCA)'), 'airport-dropoff', 35.00, 32, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Larnaca International Airport (LCA)'), 'airport-dropoff', 80.00, 75, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Larnaca International Airport (LCA)'), 'airport-dropoff', 120.00, 117, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Larnaca International Airport (LCA)'), 'airport-dropoff', 60.00, 53, true),
(get_location_id_flexible('Nicosia'), get_location_id_flexible('Paphos International Airport (PFO)'), 'airport-dropoff', 150.00, 145, true),
(get_location_id_flexible('Kyrenia'), get_location_id_flexible('Paphos International Airport (PFO)'), 'airport-dropoff', 75.00, 67, true),
(get_location_id_flexible('Famagusta'), get_location_id_flexible('Paphos International Airport (PFO)'), 'airport-dropoff', 70.00, 66, true),
(get_location_id_flexible('İskele'), get_location_id_flexible('Paphos International Airport (PFO)'), 'airport-dropoff', 50.00, 45, true),
(get_location_id_flexible('Güzelyurt'), get_location_id_flexible('Paphos International Airport (PFO)'), 'airport-dropoff', 115.00, 109, true),
(get_location_id_flexible('Lefke'), get_location_id_flexible('Paphos International Airport (PFO)'), 'airport-dropoff', 65.00, 58, true),
(get_location_id_flexible('Alsancak'), get_location_id_flexible('Paphos International Airport (PFO)'), 'airport-dropoff', 55.00, 51, true),
(get_location_id_flexible('Lapta'), get_location_id_flexible('Paphos International Airport (PFO)'), 'airport-dropoff', 60.00, 53, true),
(get_location_id_flexible('Tatlisu'), get_location_id_flexible('Paphos International Airport (PFO)'), 'airport-dropoff', 60.00, 55, true),
(get_location_id_flexible('Mehmetçik'), get_location_id_flexible('Paphos International Airport (PFO)'), 'airport-dropoff', 80.00, 73, true),
(get_location_id_flexible('Dipkarpaz'), get_location_id_flexible('Paphos International Airport (PFO)'), 'airport-dropoff', 55.00, 51, true),
(get_location_id_flexible('Yeni Erenköy'), get_location_id_flexible('Paphos International Airport (PFO)'), 'airport-dropoff', 55.00, 48, true),
(get_location_id_flexible('Doğanköy'), get_location_id_flexible('Paphos International Airport (PFO)'), 'airport-dropoff', 45.00, 42, true),
(get_location_id_flexible('Zeytinlik'), get_location_id_flexible('Paphos International Airport (PFO)'), 'airport-dropoff', 85.00, 77, true)
;

-- Verify the import
SELECT COUNT(*) as total_locations FROM locations;
SELECT COUNT(*) as total_pricing_routes FROM pricing;
SELECT transfer_type, COUNT(*) as count FROM pricing GROUP BY transfer_type;
