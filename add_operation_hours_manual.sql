-- Add operation hours fields to drivers table
-- Run this in your Supabase SQL Editor

-- Add the new columns
ALTER TABLE drivers 
ADD COLUMN IF NOT EXISTS operation_start_time TIME,
ADD COLUMN IF NOT EXISTS operation_end_time TIME,
ADD COLUMN IF NOT EXISTS available_days TEXT[] DEFAULT ARRAY['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_drivers_operation_hours ON drivers(operation_start_time, operation_end_time);
CREATE INDEX IF NOT EXISTS idx_drivers_available_days ON drivers USING GIN(available_days);

-- Add comments for documentation
COMMENT ON COLUMN drivers.operation_start_time IS 'Driver''s daily operation start time (e.g., 08:00)';
COMMENT ON COLUMN drivers.operation_end_time IS 'Driver''s daily operation end time (e.g., 18:00)';
COMMENT ON COLUMN drivers.available_days IS 'Array of days driver is available (e.g., [monday, tuesday, wednesday])';

-- Verify the changes
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'drivers' 
AND column_name IN ('operation_start_time', 'operation_end_time', 'available_days')
ORDER BY column_name; 