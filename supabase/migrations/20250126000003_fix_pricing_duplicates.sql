-- Fix duplicate pricing entries by recreating the pricing table properly

-- First, clear the pricing table
DELETE FROM pricing;

-- Function to get location ID by English name (ensure it exists)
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

-- Insert ALL pricing data in one go to avoid conflicts
INSERT INTO pricing (from_location_id, to_location_id, transfer_type, price_eur, distance_km) VALUES

-- City to City routes (bidirectional)
(get_location_id('Nicosia'), get_location_id('Kyrenia'), 'city-to-city', 20, 25),
(get_location_id('Kyrenia'), get_location_id('Nicosia'), 'city-to-city', 20, 25),
(get_location_id('Nicosia'), get_location_id('Famagusta'), 'city-to-city', 45, 60),
(get_location_id('Famagusta'), get_location_id('Nicosia'), 'city-to-city', 45, 60),
(get_location_id('Nicosia'), get_location_id('Trikomo'), 'city-to-city', 55, 70),
(get_location_id('Trikomo'), get_location_id('Nicosia'), 'city-to-city', 55, 70),
(get_location_id('Nicosia'), get_location_id('Morphou'), 'city-to-city', 40, 50),
(get_location_id('Morphou'), get_location_id('Nicosia'), 'city-to-city', 40, 50),
(get_location_id('Nicosia'), get_location_id('Lefke'), 'city-to-city', 50, 65),
(get_location_id('Lefke'), get_location_id('Nicosia'), 'city-to-city', 50, 65),
(get_location_id('Nicosia'), get_location_id('Alsancak'), 'city-to-city', 25, 30),
(get_location_id('Alsancak'), get_location_id('Nicosia'), 'city-to-city', 25, 30),
(get_location_id('Nicosia'), get_location_id('Lapta'), 'city-to-city', 25, 32),
(get_location_id('Lapta'), get_location_id('Nicosia'), 'city-to-city', 25, 32),
(get_location_id('Nicosia'), get_location_id('Tatlisu'), 'city-to-city', 40, 50),
(get_location_id('Tatlisu'), get_location_id('Nicosia'), 'city-to-city', 40, 50),
(get_location_id('Nicosia'), get_location_id('Mehmetçik'), 'city-to-city', 55, 75),
(get_location_id('Mehmetçik'), get_location_id('Nicosia'), 'city-to-city', 55, 75),
(get_location_id('Nicosia'), get_location_id('Dipkarpaz'), 'city-to-city', 85, 110),
(get_location_id('Dipkarpaz'), get_location_id('Nicosia'), 'city-to-city', 85, 110),
(get_location_id('Nicosia'), get_location_id('Yeni Erenköy'), 'city-to-city', 70, 95),
(get_location_id('Yeni Erenköy'), get_location_id('Nicosia'), 'city-to-city', 70, 95),
(get_location_id('Nicosia'), get_location_id('Doğanköy'), 'city-to-city', 25, 28),
(get_location_id('Doğanköy'), get_location_id('Nicosia'), 'city-to-city', 25, 28),
(get_location_id('Nicosia'), get_location_id('Zeytinlik'), 'city-to-city', 20, 27),
(get_location_id('Zeytinlik'), get_location_id('Nicosia'), 'city-to-city', 20, 27),

-- Kyrenia to other cities
(get_location_id('Kyrenia'), get_location_id('Famagusta'), 'city-to-city', 75, 102),
(get_location_id('Famagusta'), get_location_id('Kyrenia'), 'city-to-city', 75, 102),
(get_location_id('Kyrenia'), get_location_id('Trikomo'), 'city-to-city', 55, 70),
(get_location_id('Trikomo'), get_location_id('Kyrenia'), 'city-to-city', 55, 70),
(get_location_id('Kyrenia'), get_location_id('Morphou'), 'city-to-city', 60, 76),
(get_location_id('Morphou'), get_location_id('Kyrenia'), 'city-to-city', 60, 76),

-- Ercan Airport - Pickup routes
(get_location_id('Ercan International Airport (ECN)'), get_location_id('Nicosia'), 'airport-pickup', 25, 23),
(get_location_id('Ercan International Airport (ECN)'), get_location_id('Kyrenia'), 'airport-pickup', 50, 44),
(get_location_id('Ercan International Airport (ECN)'), get_location_id('Famagusta'), 'airport-pickup', 50, 45),
(get_location_id('Ercan International Airport (ECN)'), get_location_id('Trikomo'), 'airport-pickup', 65, 60),
(get_location_id('Ercan International Airport (ECN)'), get_location_id('Morphou'), 'airport-pickup', 70, 65),
(get_location_id('Ercan International Airport (ECN)'), get_location_id('Lefke'), 'airport-pickup', 95, 90),
(get_location_id('Ercan International Airport (ECN)'), get_location_id('Alsancak'), 'airport-pickup', 110, 107),
(get_location_id('Ercan International Airport (ECN)'), get_location_id('Lapta'), 'airport-pickup', 60, 55),
(get_location_id('Ercan International Airport (ECN)'), get_location_id('Tatlisu'), 'airport-pickup', 30, 26),
(get_location_id('Ercan International Airport (ECN)'), get_location_id('Mehmetçik'), 'airport-pickup', 30, 27),
(get_location_id('Ercan International Airport (ECN)'), get_location_id('Dipkarpaz'), 'airport-pickup', 120, 114),
(get_location_id('Ercan International Airport (ECN)'), get_location_id('Yeni Erenköy'), 'airport-pickup', 105, 100),
(get_location_id('Ercan International Airport (ECN)'), get_location_id('Doğanköy'), 'airport-pickup', 50, 47),
(get_location_id('Ercan International Airport (ECN)'), get_location_id('Zeytinlik'), 'airport-pickup', 95, 94),

-- Ercan Airport - Drop-off routes  
(get_location_id('Nicosia'), get_location_id('Ercan International Airport (ECN)'), 'airport-dropoff', 25, 23),
(get_location_id('Kyrenia'), get_location_id('Ercan International Airport (ECN)'), 'airport-dropoff', 50, 44),
(get_location_id('Famagusta'), get_location_id('Ercan International Airport (ECN)'), 'airport-dropoff', 50, 45),
(get_location_id('Trikomo'), get_location_id('Ercan International Airport (ECN)'), 'airport-dropoff', 65, 60),
(get_location_id('Morphou'), get_location_id('Ercan International Airport (ECN)'), 'airport-dropoff', 70, 65),
(get_location_id('Lefke'), get_location_id('Ercan International Airport (ECN)'), 'airport-dropoff', 95, 90),
(get_location_id('Alsancak'), get_location_id('Ercan International Airport (ECN)'), 'airport-dropoff', 45, 42),
(get_location_id('Lapta'), get_location_id('Ercan International Airport (ECN)'), 'airport-dropoff', 60, 55),
(get_location_id('Tatlisu'), get_location_id('Ercan International Airport (ECN)'), 'airport-dropoff', 95, 94),
(get_location_id('Mehmetçik'), get_location_id('Ercan International Airport (ECN)'), 'airport-dropoff', 85, 76),
(get_location_id('Dipkarpaz'), get_location_id('Ercan International Airport (ECN)'), 'airport-dropoff', 65, 60),
(get_location_id('Yeni Erenköy'), get_location_id('Ercan International Airport (ECN)'), 'airport-dropoff', 105, 100),
(get_location_id('Doğanköy'), get_location_id('Ercan International Airport (ECN)'), 'airport-dropoff', 70, 62),
(get_location_id('Zeytinlik'), get_location_id('Ercan International Airport (ECN)'), 'airport-dropoff', 65, 59),

-- Larnaca Airport - Pickup routes
(get_location_id('Larnaca International Airport (LCA)'), get_location_id('Nicosia'), 'airport-pickup', 60, 55),
(get_location_id('Larnaca International Airport (LCA)'), get_location_id('Kyrenia'), 'airport-pickup', 90, 84),
(get_location_id('Larnaca International Airport (LCA)'), get_location_id('Famagusta'), 'airport-pickup', 35, 30),
(get_location_id('Larnaca International Airport (LCA)'), get_location_id('Trikomo'), 'airport-pickup', 95, 92),
(get_location_id('Larnaca International Airport (LCA)'), get_location_id('Morphou'), 'airport-pickup', 90, 85),
(get_location_id('Larnaca International Airport (LCA)'), get_location_id('Lefke'), 'airport-pickup', 100, 96),
(get_location_id('Larnaca International Airport (LCA)'), get_location_id('Alsancak'), 'airport-pickup', 95, 90),
(get_location_id('Larnaca International Airport (LCA)'), get_location_id('Lapta'), 'airport-pickup', 70, 65),
(get_location_id('Larnaca International Airport (LCA)'), get_location_id('Tatlisu'), 'airport-pickup', 70, 65),
(get_location_id('Larnaca International Airport (LCA)'), get_location_id('Mehmetçik'), 'airport-pickup', 60, 55),
(get_location_id('Larnaca International Airport (LCA)'), get_location_id('Dipkarpaz'), 'airport-pickup', 110, 108),
(get_location_id('Larnaca International Airport (LCA)'), get_location_id('Yeni Erenköy'), 'airport-pickup', 90, 82),
(get_location_id('Larnaca International Airport (LCA)'), get_location_id('Doğanköy'), 'airport-pickup', 30, 28),
(get_location_id('Larnaca International Airport (LCA)'), get_location_id('Zeytinlik'), 'airport-pickup', 65, 59),

-- Larnaca Airport - Drop-off routes
(get_location_id('Nicosia'), get_location_id('Larnaca International Airport (LCA)'), 'airport-dropoff', 60, 55),
(get_location_id('Kyrenia'), get_location_id('Larnaca International Airport (LCA)'), 'airport-dropoff', 90, 84),
(get_location_id('Famagusta'), get_location_id('Larnaca International Airport (LCA)'), 'airport-dropoff', 50, 44),
(get_location_id('Trikomo'), get_location_id('Larnaca International Airport (LCA)'), 'airport-dropoff', 115, 109),
(get_location_id('Morphou'), get_location_id('Larnaca International Airport (LCA)'), 'airport-dropoff', 70, 62),
(get_location_id('Lefke'), get_location_id('Larnaca International Airport (LCA)'), 'airport-dropoff', 30, 25),
(get_location_id('Alsancak'), get_location_id('Larnaca International Airport (LCA)'), 'airport-dropoff', 90, 81),
(get_location_id('Lapta'), get_location_id('Larnaca International Airport (LCA)'), 'airport-dropoff', 100, 95),
(get_location_id('Tatlisu'), get_location_id('Larnaca International Airport (LCA)'), 'airport-dropoff', 105, 103),
(get_location_id('Mehmetçik'), get_location_id('Larnaca International Airport (LCA)'), 'airport-dropoff', 50, 44),
(get_location_id('Dipkarpaz'), get_location_id('Larnaca International Airport (LCA)'), 'airport-dropoff', 35, 32),
(get_location_id('Yeni Erenköy'), get_location_id('Larnaca International Airport (LCA)'), 'airport-dropoff', 80, 75),
(get_location_id('Doğanköy'), get_location_id('Larnaca International Airport (LCA)'), 'airport-dropoff', 120, 117),
(get_location_id('Zeytinlik'), get_location_id('Larnaca International Airport (LCA)'), 'airport-dropoff', 60, 53),

-- Paphos Airport - Pickup routes
(get_location_id('Paphos International Airport (PFO)'), get_location_id('Nicosia'), 'airport-pickup', 150, 145),
(get_location_id('Paphos International Airport (PFO)'), get_location_id('Kyrenia'), 'airport-pickup', 115, 112),
(get_location_id('Paphos International Airport (PFO)'), get_location_id('Famagusta'), 'airport-pickup', 90, 83),
(get_location_id('Paphos International Airport (PFO)'), get_location_id('Trikomo'), 'airport-pickup', 110, 105),
(get_location_id('Paphos International Airport (PFO)'), get_location_id('Morphou'), 'airport-pickup', 55, 48),
(get_location_id('Paphos International Airport (PFO)'), get_location_id('Lefke'), 'airport-pickup', 90, 85),
(get_location_id('Paphos International Airport (PFO)'), get_location_id('Alsancak'), 'airport-pickup', 65, 60),
(get_location_id('Paphos International Airport (PFO)'), get_location_id('Lapta'), 'airport-pickup', 65, 57),
(get_location_id('Paphos International Airport (PFO)'), get_location_id('Tatlisu'), 'airport-pickup', 55, 51),
(get_location_id('Paphos International Airport (PFO)'), get_location_id('Mehmetçik'), 'airport-pickup', 40, 37),
(get_location_id('Paphos International Airport (PFO)'), get_location_id('Dipkarpaz'), 'airport-pickup', 110, 106),
(get_location_id('Paphos International Airport (PFO)'), get_location_id('Yeni Erenköy'), 'airport-pickup', 55, 52),
(get_location_id('Paphos International Airport (PFO)'), get_location_id('Doğanköy'), 'airport-pickup', 95, 92),
(get_location_id('Paphos International Airport (PFO)'), get_location_id('Zeytinlik'), 'airport-pickup', 80, 75),

-- Paphos Airport - Drop-off routes
(get_location_id('Nicosia'), get_location_id('Paphos International Airport (PFO)'), 'airport-dropoff', 150, 145),
(get_location_id('Kyrenia'), get_location_id('Paphos International Airport (PFO)'), 'airport-dropoff', 75, 67),
(get_location_id('Famagusta'), get_location_id('Paphos International Airport (PFO)'), 'airport-dropoff', 70, 66),
(get_location_id('Trikomo'), get_location_id('Paphos International Airport (PFO)'), 'airport-dropoff', 50, 45),
(get_location_id('Morphou'), get_location_id('Paphos International Airport (PFO)'), 'airport-dropoff', 115, 109),
(get_location_id('Lefke'), get_location_id('Paphos International Airport (PFO)'), 'airport-dropoff', 65, 58),
(get_location_id('Alsancak'), get_location_id('Paphos International Airport (PFO)'), 'airport-dropoff', 55, 51),
(get_location_id('Lapta'), get_location_id('Paphos International Airport (PFO)'), 'airport-dropoff', 60, 53),
(get_location_id('Tatlisu'), get_location_id('Paphos International Airport (PFO)'), 'airport-dropoff', 60, 55),
(get_location_id('Mehmetçik'), get_location_id('Paphos International Airport (PFO)'), 'airport-dropoff', 80, 73),
(get_location_id('Dipkarpaz'), get_location_id('Paphos International Airport (PFO)'), 'airport-dropoff', 55, 51),
(get_location_id('Yeni Erenköy'), get_location_id('Paphos International Airport (PFO)'), 'airport-dropoff', 55, 48),
(get_location_id('Doğanköy'), get_location_id('Paphos International Airport (PFO)'), 'airport-dropoff', 45, 42),
(get_location_id('Zeytinlik'), get_location_id('Paphos International Airport (PFO)'), 'airport-dropoff', 85, 77);

-- Verify the data was inserted correctly
SELECT 
  COUNT(*) as total_routes,
  COUNT(CASE WHEN transfer_type = 'city-to-city' THEN 1 END) as city_routes,
  COUNT(CASE WHEN transfer_type = 'airport-pickup' THEN 1 END) as pickup_routes,
  COUNT(CASE WHEN transfer_type = 'airport-dropoff' THEN 1 END) as dropoff_routes
FROM pricing; 