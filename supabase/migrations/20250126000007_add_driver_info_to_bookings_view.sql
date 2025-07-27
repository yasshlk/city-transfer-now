-- Update the bookings_with_locations view to include driver information
-- Run this in your Supabase SQL Editor

-- Drop the existing view
DROP VIEW IF EXISTS bookings_with_locations;

-- Create updated view with driver information
CREATE OR REPLACE VIEW bookings_with_locations AS
SELECT 
  b.id,
  b.booking_id,
  b.client_name,
  b.email,
  b.whatsapp_number,
  b.nationality,
  b.ride_type,
  
  -- Location names instead of IDs
  pickup.name_en as pickup_location,
  pickup.name_tr as pickup_location_tr,
  dropoff.name_en as dropoff_location,
  dropoff.name_tr as dropoff_location_tr,
  
  -- Trip details
  b.trip_date,
  b.trip_time,
  b.flight_number,
  b.flight_time,
  b.passenger_count,
  b.vehicle_count,
  
  -- Pricing (simplified)
  b.base_price_eur,
  b.total_price_eur,
  b.reservation_fee_eur,
  b.cash_amount_eur,
  b.currency_used,
  b.exchange_rate,
  
  -- Status
  b.status,
  b.assigned_driver_id,
  b.assigned_vehicle_id,
  b.special_requests,
  b.notes,
  
  -- Timestamps
  b.created_at,
  b.updated_at,
  b.confirmed_at,
  b.completed_at,
  
  -- Payment status from payments table (latest payment)
  COALESCE(latest_payment.payment_status, 'pending') as payment_status,
  latest_payment.paid_at,
  
  -- Driver information
  d.full_name as driver_name,
  d.phone as driver_phone,
  d.email as driver_email,
  d.license_number as driver_license,
  d.rating as driver_rating,
  d.total_rides as driver_total_rides,
  d.years_experience as driver_experience,
  d.operation_start_time as driver_start_time,
  d.operation_end_time as driver_end_time,
  d.is_active as driver_is_active,
  d.approval_status as driver_approval_status
  
FROM bookings b
LEFT JOIN locations pickup ON b.from_location_id = pickup.id
LEFT JOIN locations dropoff ON b.to_location_id = dropoff.id
LEFT JOIN drivers d ON b.assigned_driver_id = d.id
LEFT JOIN LATERAL (
  SELECT payment_status, paid_at
  FROM payments p
  WHERE p.booking_id = b.id
  ORDER BY p.created_at DESC
  LIMIT 1
) latest_payment ON true;

-- Add comment to the view
COMMENT ON VIEW bookings_with_locations IS 'View showing bookings with location names and driver information instead of IDs';

-- Verify the updated view
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'bookings_with_locations'
AND column_name LIKE '%driver%'
ORDER BY column_name; 