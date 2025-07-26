-- Add operation hours fields to drivers table
ALTER TABLE drivers 
ADD COLUMN operation_start_time TIME,
ADD COLUMN operation_end_time TIME,
ADD COLUMN available_days TEXT[] DEFAULT ARRAY['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

-- Add index for operation hours queries
CREATE INDEX idx_drivers_operation_hours ON drivers(operation_start_time, operation_end_time);
CREATE INDEX idx_drivers_available_days ON drivers USING GIN(available_days);

-- Add comment for documentation
COMMENT ON COLUMN drivers.operation_start_time IS 'Driver''s daily operation start time (e.g., 08:00)';
COMMENT ON COLUMN drivers.operation_end_time IS 'Driver''s daily operation end time (e.g., 18:00)';
COMMENT ON COLUMN drivers.available_days IS 'Array of days driver is available (e.g., [monday, tuesday, wednesday])'; 