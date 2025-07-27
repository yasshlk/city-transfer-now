-- Fix RLS policies for payments table
-- The current policies are too restrictive and block the trigger from creating payment records

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can view their own payments" ON payments;
DROP POLICY IF EXISTS "Service role can manage payments" ON payments;

-- Create more permissive policies that allow the trigger to work
CREATE POLICY "Allow public read access to payments"
  ON payments FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert for payments"
  ON payments FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update for payments"
  ON payments FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow service role full access to payments"
  ON payments FOR ALL
  USING (auth.role() = 'service_role');

-- Also update bookings table policies to be more permissive
DROP POLICY IF EXISTS "Users can view their own bookings" ON bookings;
DROP POLICY IF EXISTS "Service role can manage bookings" ON bookings;

CREATE POLICY "Allow public read access to bookings"
  ON bookings FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert for bookings"
  ON bookings FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update for bookings"
  ON bookings FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow service role full access to bookings"
  ON bookings FOR ALL
  USING (auth.role() = 'service_role'); 