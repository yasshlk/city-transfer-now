-- Migration: Create driver storage bucket
-- This migration sets up Supabase storage for driver documents

-- Create storage bucket for driver documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'driver-documents',
  'driver-documents',
  false, -- Private bucket for security
  5242880, -- 5MB file size limit
  ARRAY['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
) ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for driver documents bucket
CREATE POLICY "Driver documents are private" ON storage.objects
  FOR ALL USING (bucket_id = 'driver-documents');

-- Create a function to generate secure file paths
CREATE OR REPLACE FUNCTION generate_driver_file_path(
  driver_id INTEGER,
  file_type TEXT,
  file_name TEXT
) RETURNS TEXT AS $$
BEGIN
  RETURN file_type || '/' || driver_id || '/' || EXTRACT(EPOCH FROM NOW())::TEXT || '_' || file_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to clean up driver files when driver is deleted
CREATE OR REPLACE FUNCTION cleanup_driver_files()
RETURNS TRIGGER AS $$
BEGIN
  -- Delete all files associated with the deleted driver
  DELETE FROM storage.objects 
  WHERE bucket_id = 'driver-documents' 
  AND name LIKE OLD.id || '/%';
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to clean up files when driver is deleted
CREATE TRIGGER cleanup_driver_files_trigger
  BEFORE DELETE ON drivers
  FOR EACH ROW
  EXECUTE FUNCTION cleanup_driver_files();

-- Add metadata columns to drivers table for file tracking
ALTER TABLE drivers 
ADD COLUMN IF NOT EXISTS license_file_url TEXT,
ADD COLUMN IF NOT EXISTS id_file_url TEXT,
ADD COLUMN IF NOT EXISTS application_status TEXT DEFAULT 'pending' CHECK (application_status IN ('pending', 'approved', 'rejected', 'under_review')),
ADD COLUMN IF NOT EXISTS application_notes TEXT;

-- Create index for application status
CREATE INDEX IF NOT EXISTS idx_drivers_application_status ON drivers(application_status);

-- Create a view for driver applications (for admin use)
CREATE OR REPLACE VIEW driver_applications AS
SELECT 
  d.id,
  d.full_name,
  d.phone,
  d.email,
  d.license_number,
  d.years_experience,
  d.service_areas,
  d.application_status,
  d.application_notes,
  d.license_file_url,
  d.id_file_url,
  d.created_at as application_date,
  v.brand_model,
  v.license_plate,
  v.seat_count,
  v.has_ac
FROM drivers d
LEFT JOIN vehicles v ON d.id = v.driver_id
WHERE d.application_status = 'pending'
ORDER BY d.created_at DESC;

-- Grant permissions for the view
GRANT SELECT ON driver_applications TO authenticated;
GRANT SELECT ON driver_applications TO anon;

-- Create function to update driver application status
CREATE OR REPLACE FUNCTION update_driver_application_status(
  driver_id INTEGER,
  new_status TEXT,
  notes TEXT DEFAULT NULL
) RETURNS BOOLEAN AS $$
BEGIN
  UPDATE drivers 
  SET 
    application_status = new_status,
    application_notes = COALESCE(notes, application_notes),
    is_active = CASE WHEN new_status = 'approved' THEN true ELSE is_active END,
    updated_at = NOW()
  WHERE id = driver_id;
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get driver application details
CREATE OR REPLACE FUNCTION get_driver_application(driver_id INTEGER)
RETURNS TABLE (
  id INTEGER,
  full_name TEXT,
  phone TEXT,
  email TEXT,
  license_number TEXT,
  years_experience INTEGER,
  service_areas TEXT[],
  application_status TEXT,
  application_notes TEXT,
  license_file_url TEXT,
  id_file_url TEXT,
  application_date TIMESTAMP WITH TIME ZONE,
  brand_model TEXT,
  license_plate TEXT,
  seat_count INTEGER,
  has_ac BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    d.id,
    d.full_name,
    d.phone,
    d.email,
    d.license_number,
    d.years_experience,
    d.service_areas,
    d.application_status,
    d.application_notes,
    d.license_file_url,
    d.id_file_url,
    d.created_at as application_date,
    v.brand_model,
    v.license_plate,
    v.seat_count,
    v.has_ac
  FROM drivers d
  LEFT JOIN vehicles v ON d.id = v.driver_id
  WHERE d.id = driver_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER; 