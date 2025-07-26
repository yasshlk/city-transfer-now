-- Migration: Improve booking structure
-- 1. Add email as required field
-- 2. Create separate payments table
-- 3. Remove payment details from bookings table
-- 4. Create view for bookings with location names

-- First, create payments table
CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  
  -- Payment provider details
  stripe_session_id TEXT,
  stripe_payment_intent_id TEXT,
  stripe_charge_id TEXT,
  
  -- Amount details
  amount_eur DECIMAL(10,2) NOT NULL,
  currency_used TEXT DEFAULT 'EUR',
  exchange_rate DECIMAL(10,4) DEFAULT 1.0000,
  amount_in_currency DECIMAL(10,2), -- Amount in the currency used
  
  -- Payment status and timing
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'processing', 'paid', 'failed', 'refunded', 'disputed')),
  payment_method TEXT DEFAULT 'card' CHECK (payment_method IN ('card', 'bank_transfer', 'cash', 'other')),
  paid_at TIMESTAMP WITH TIME ZONE,
  
  -- Failure/refund details
  failure_reason TEXT,
  refund_reason TEXT,
  refunded_at TIMESTAMP WITH TIME ZONE,
  refunded_amount DECIMAL(10,2),
  
  -- Metadata
  payment_metadata JSONB, -- Store additional payment provider data
  notes TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for payments table
CREATE INDEX idx_payments_booking_id ON payments(booking_id);
CREATE INDEX idx_payments_status ON payments(payment_status);
CREATE INDEX idx_payments_stripe_session ON payments(stripe_session_id);
CREATE INDEX idx_payments_paid_at ON payments(paid_at);

-- Enable RLS for payments
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Create policy for payments (similar to bookings)
CREATE POLICY "Users can view their own payments"
  ON payments FOR SELECT
  USING (true); -- For now, allow reading all payments

CREATE POLICY "Service role can manage payments"
  ON payments FOR ALL
  USING (auth.role() = 'service_role');

-- Update bookings table
-- 1. Make email required (NOT NULL)
-- 2. Remove payment-related columns (move to payments table)

-- Add email column as NOT NULL (with default for existing records)
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS email TEXT;

-- Update existing records to have a default email if none exists
UPDATE bookings 
SET email = 'noemail@temp.com' 
WHERE email IS NULL OR email = '';

-- Now make email NOT NULL
ALTER TABLE bookings 
ALTER COLUMN email SET NOT NULL;

-- Remove payment-related columns from bookings table
-- (Keep them for now, we'll create a view that doesn't show them)
-- ALTER TABLE bookings DROP COLUMN IF EXISTS stripe_session_id;
-- ALTER TABLE bookings DROP COLUMN IF EXISTS stripe_payment_intent_id;
-- ALTER TABLE bookings DROP COLUMN IF EXISTS paid_at;

-- Create a view that shows bookings with location names instead of IDs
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
  
  -- Status (remove payment details, they're in payments table now)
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
  latest_payment.paid_at
  
FROM bookings b
LEFT JOIN locations pickup ON b.from_location_id = pickup.id
LEFT JOIN locations dropoff ON b.to_location_id = dropoff.id
LEFT JOIN LATERAL (
  SELECT payment_status, paid_at
  FROM payments p
  WHERE p.booking_id = b.id
  ORDER BY p.created_at DESC
  LIMIT 1
) latest_payment ON true;

-- Create a function to automatically create payment record when booking is created
CREATE OR REPLACE FUNCTION create_payment_for_booking()
RETURNS TRIGGER AS $$
BEGIN
  -- Create payment record for the new booking
  INSERT INTO payments (
    booking_id,
    amount_eur,
    currency_used,
    exchange_rate,
    payment_status,
    payment_method
  ) VALUES (
    NEW.id,
    NEW.reservation_fee_eur,
    NEW.currency_used,
    NEW.exchange_rate,
    'pending',
    'card'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically create payment record
DROP TRIGGER IF EXISTS trigger_create_payment_for_booking ON bookings;
CREATE TRIGGER trigger_create_payment_for_booking
  AFTER INSERT ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION create_payment_for_booking();

-- Create function to update booking status when payment is completed
CREATE OR REPLACE FUNCTION update_booking_on_payment()
RETURNS TRIGGER AS $$
BEGIN
  -- If payment status changed to 'paid', update booking status
  IF NEW.payment_status = 'paid' AND OLD.payment_status != 'paid' THEN
    UPDATE bookings 
    SET 
      status = CASE 
        WHEN status = 'pending' THEN 'confirmed'
        ELSE status 
      END,
      confirmed_at = CASE 
        WHEN status = 'pending' THEN NOW()
        ELSE confirmed_at
      END,
      updated_at = NOW()
    WHERE id = NEW.booking_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for payment status updates
DROP TRIGGER IF EXISTS trigger_update_booking_on_payment ON payments;
CREATE TRIGGER trigger_update_booking_on_payment
  AFTER UPDATE ON payments
  FOR EACH ROW
  EXECUTE FUNCTION update_booking_on_payment();

-- Add some helpful functions for getting booking details

-- Function to get full booking details with payment info
CREATE OR REPLACE FUNCTION get_booking_details(booking_uuid TEXT)
RETURNS TABLE (
  booking_id TEXT,
  client_name TEXT,
  email TEXT,
  whatsapp_number TEXT,
  pickup_location TEXT,
  dropoff_location TEXT,
  trip_date DATE,
  trip_time TIME,
  passenger_count INTEGER,
  total_price_eur DECIMAL,
  payment_status TEXT,
  booking_status TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    bwl.booking_id,
    bwl.client_name,
    bwl.email,
    bwl.whatsapp_number,
    bwl.pickup_location,
    bwl.dropoff_location,
    bwl.trip_date,
    bwl.trip_time,
    bwl.passenger_count,
    bwl.total_price_eur,
    bwl.payment_status,
    bwl.status as booking_status
  FROM bookings_with_locations bwl
  WHERE bwl.booking_id = booking_uuid;
END;
$$ LANGUAGE plpgsql;

-- Add comment to document the new structure
COMMENT ON TABLE payments IS 'Separate table for payment details to keep bookings table clean';
COMMENT ON VIEW bookings_with_locations IS 'View showing bookings with location names instead of IDs';
COMMENT ON FUNCTION get_booking_details IS 'Helper function to get complete booking details including payment status'; 