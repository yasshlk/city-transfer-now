-- STEP 3: Insert basic pricing data
-- Run this after step 2 completes successfully

-- Insert essential Ercan Airport routes
INSERT INTO pricing (from_location_id, to_location_id, transfer_type, price_eur, distance_km) VALUES
-- Ercan Airport Pickups
(1, 4, 'airport-pickup', 25, 23), -- Ercan to Nicosia
(1, 5, 'airport-pickup', 50, 44), -- Ercan to Kyrenia
(1, 6, 'airport-pickup', 50, 45), -- Ercan to Famagusta

-- Ercan Airport Drop-offs
(4, 1, 'airport-dropoff', 25, 23), -- Nicosia to Ercan
(5, 1, 'airport-dropoff', 50, 44), -- Kyrenia to Ercan
(6, 1, 'airport-dropoff', 50, 45), -- Famagusta to Ercan

-- Basic City to City routes
(4, 5, 'city-to-city', 20, 25), -- Nicosia to Kyrenia
(5, 4, 'city-to-city', 20, 25), -- Kyrenia to Nicosia
(4, 6, 'city-to-city', 45, 60), -- Nicosia to Famagusta
(6, 4, 'city-to-city', 45, 60), -- Famagusta to Nicosia
(5, 6, 'city-to-city', 75, 102), -- Kyrenia to Famagusta
(6, 5, 'city-to-city', 75, 102); -- Famagusta to Kyrenia

-- Verify pricing was inserted
SELECT COUNT(*) as total_routes,
       COUNT(CASE WHEN transfer_type = 'airport-pickup' THEN 1 END) as pickup_routes,
       COUNT(CASE WHEN transfer_type = 'airport-dropoff' THEN 1 END) as dropoff_routes,
       COUNT(CASE WHEN transfer_type = 'city-to-city' THEN 1 END) as city_routes
FROM pricing; 