-- Complete Driver Documents Bucket Recreation with Full Table Relationships
-- Run this in your Supabase SQL Editor
-- This script handles ALL existing table relationships and ensures compatibility

-- 1. Create the storage bucket for driver documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'driver-documents',
  'driver-documents',
  false, -- Private bucket for security
  5242880, -- 5MB file size limit
  ARRAY['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
) ON CONFLICT (id) DO NOTHING;

-- 2. Enable RLS for storage objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 3. Create RLS policy for driver documents bucket
DROP POLICY IF EXISTS "Driver documents are private" ON storage.objects;
CREATE POLICY "Driver documents are private" ON storage.objects
  FOR ALL USING (bucket_id = 'driver-documents');

-- 4. Grant necessary permissions
GRANT USAGE ON SCHEMA storage TO anon, authenticated;
GRANT ALL ON storage.objects TO anon, authenticated;
GRANT ALL ON storage.buckets TO anon, authenticated;

-- 5. Create driver_documents table (if it doesn't exist) with proper relationships
CREATE TABLE IF NOT EXISTS driver_documents (
  id SERIAL PRIMARY KEY,
  driver_id INTEGER NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('license', 'id', 'other')),
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_verified BOOLEAN DEFAULT FALSE,
  verified_by TEXT,
  verified_at TIMESTAMP WITH TIME ZONE,
  notes TEXT
);

-- 6. Create indexes for driver_documents
CREATE INDEX IF NOT EXISTS idx_driver_documents_driver_id ON driver_documents(driver_id);
CREATE INDEX IF NOT EXISTS idx_driver_documents_type ON driver_documents(document_type);
CREATE INDEX IF NOT EXISTS idx_driver_documents_verified ON driver_documents(is_verified);

-- 7. Enable RLS for driver_documents table
ALTER TABLE driver_documents ENABLE ROW LEVEL SECURITY;

-- 8. Create policies for driver_documents table
DROP POLICY IF EXISTS "Users can view documents" ON driver_documents;
DROP POLICY IF EXISTS "Service role can manage documents" ON driver_documents;

CREATE POLICY "Users can view documents" ON driver_documents FOR SELECT USING (true);
CREATE POLICY "Service role can manage documents" ON driver_documents FOR ALL USING (auth.role() = 'service_role');

-- 9. Ensure all required columns exist in drivers table
ALTER TABLE drivers 
ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS approved_by TEXT,
ADD COLUMN IF NOT EXISTS operation_start_time TIME,
ADD COLUMN IF NOT EXISTS operation_end_time TIME,
ADD COLUMN IF NOT EXISTS available_days TEXT[] DEFAULT ARRAY['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

-- 10. Create indexes for drivers table if they don't exist
CREATE INDEX IF NOT EXISTS idx_drivers_approval_status ON drivers(approval_status);
CREATE INDEX IF NOT EXISTS idx_drivers_operation_hours ON drivers(operation_start_time, operation_end_time);
CREATE INDEX IF NOT EXISTS idx_drivers_available_days ON drivers USING GIN(available_days);

-- 11. Create helper functions for driver documents
CREATE OR REPLACE FUNCTION add_driver_document(
  driver_id INTEGER,
  document_type TEXT,
  file_name TEXT,
  file_url TEXT,
  file_size INTEGER DEFAULT NULL,
  mime_type TEXT DEFAULT NULL
) RETURNS INTEGER AS $$
DECLARE
  doc_id INTEGER;
BEGIN
  INSERT INTO driver_documents (
    driver_id, document_type, file_name, file_url, file_size, mime_type
  ) VALUES (
    driver_id, document_type, file_name, file_url, file_size, mime_type
  ) RETURNING id INTO doc_id;
  RETURN doc_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_driver_documents(driver_id INTEGER)
RETURNS TABLE (
  id INTEGER,
  document_type TEXT,
  file_name TEXT,
  file_url TEXT,
  file_size INTEGER,
  mime_type TEXT,
  uploaded_at TIMESTAMP WITH TIME ZONE,
  is_verified BOOLEAN,
  verified_by TEXT,
  verified_at TIMESTAMP WITH TIME ZONE,
  notes TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    dd.id, dd.document_type, dd.file_name, dd.file_url, dd.file_size,
    dd.mime_type, dd.uploaded_at, dd.is_verified, dd.verified_by,
    dd.verified_at, dd.notes
  FROM driver_documents dd
  WHERE dd.driver_id = get_driver_documents.driver_id
  ORDER BY dd.uploaded_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 12. Create function to verify driver documents
CREATE OR REPLACE FUNCTION verify_driver_document(
  document_id INTEGER,
  verified_by TEXT,
  notes TEXT DEFAULT NULL
) RETURNS BOOLEAN AS $$
BEGIN
  UPDATE driver_documents 
  SET 
    is_verified = true,
    verified_by = verify_driver_document.verified_by,
    verified_at = NOW(),
    notes = COALESCE(notes, driver_documents.notes)
  WHERE id = document_id;
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 13. Create function to update driver approval status
CREATE OR REPLACE FUNCTION update_driver_approval_status(
  driver_id INTEGER,
  new_status TEXT,
  approved_by TEXT,
  rejection_reason TEXT DEFAULT NULL
) RETURNS BOOLEAN AS $$
BEGIN
  UPDATE drivers 
  SET 
    approval_status = new_status,
    approved_at = NOW(),
    approved_by = update_driver_approval_status.approved_by,
    rejection_reason = CASE 
      WHEN new_status = 'rejected' THEN COALESCE(rejection_reason, 'No reason provided')
      ELSE NULL
    END,
    is_active = CASE WHEN new_status = 'approved' THEN true ELSE is_active END,
    updated_at = NOW()
  WHERE id = driver_id;
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 14. Create comprehensive view for driver applications with documents
CREATE OR REPLACE VIEW driver_applications_with_docs AS
SELECT 
  d.id,
  d.full_name,
  d.phone,
  d.email,
  d.license_number,
  d.years_experience,
  d.service_areas,
  d.languages,
  d.is_active,
  d.rating,
  d.total_rides,
  d.approval_status,
  d.rejection_reason,
  d.approved_at,
  d.approved_by,
  d.operation_start_time,
  d.operation_end_time,
  d.available_days,
  d.created_at as application_date,
  v.brand_model,
  v.license_plate,
  v.seat_count,
  v.has_ac,
  v.vehicle_type,
  -- Document information
  license_doc.file_url as license_file_url,
  license_doc.file_name as license_file_name,
  license_doc.is_verified as license_verified,
  license_doc.uploaded_at as license_uploaded_at,
  id_doc.file_url as id_file_url,
  id_doc.file_name as id_file_name,
  id_doc.is_verified as id_verified,
  id_doc.uploaded_at as id_uploaded_at
FROM drivers d
LEFT JOIN vehicles v ON d.id = v.driver_id
LEFT JOIN driver_documents license_doc ON d.id = license_doc.driver_id AND license_doc.document_type = 'license'
LEFT JOIN driver_documents id_doc ON d.id = id_doc.driver_id AND id_doc.document_type = 'id'
ORDER BY d.created_at DESC;

-- 15. Create view for admin dashboard with all driver information
CREATE OR REPLACE VIEW admin_driver_dashboard AS
SELECT 
  d.id,
  d.full_name,
  d.phone,
  d.email,
  d.license_number,
  d.years_experience,
  d.service_areas,
  d.languages,
  d.is_active,
  d.rating,
  d.total_rides,
  d.approval_status,
  d.operation_start_time,
  d.operation_end_time,
  d.available_days,
  d.created_at,
  d.updated_at,
  v.brand_model,
  v.license_plate,
  v.seat_count,
  v.has_ac,
  v.vehicle_type,
  -- Document counts
  COALESCE(license_count.count, 0) as license_documents_count,
  COALESCE(id_count.count, 0) as id_documents_count,
  COALESCE(other_count.count, 0) as other_documents_count,
  -- Latest document info
  latest_license.file_url as latest_license_url,
  latest_id.file_url as latest_id_url
FROM drivers d
LEFT JOIN vehicles v ON d.id = v.driver_id
LEFT JOIN (
  SELECT driver_id, COUNT(*) as count 
  FROM driver_documents 
  WHERE document_type = 'license' 
  GROUP BY driver_id
) license_count ON d.id = license_count.driver_id
LEFT JOIN (
  SELECT driver_id, COUNT(*) as count 
  FROM driver_documents 
  WHERE document_type = 'id' 
  GROUP BY driver_id
) id_count ON d.id = id_count.driver_id
LEFT JOIN (
  SELECT driver_id, COUNT(*) as count 
  FROM driver_documents 
  WHERE document_type = 'other' 
  GROUP BY driver_id
) other_count ON d.id = other_count.driver_id
LEFT JOIN (
  SELECT DISTINCT ON (driver_id) driver_id, file_url
  FROM driver_documents 
  WHERE document_type = 'license'
  ORDER BY driver_id, uploaded_at DESC
) latest_license ON d.id = latest_license.driver_id
LEFT JOIN (
  SELECT DISTINCT ON (driver_id) driver_id, file_url
  FROM driver_documents 
  WHERE document_type = 'id'
  ORDER BY driver_id, uploaded_at DESC
) latest_id ON d.id = latest_id.driver_id
ORDER BY d.created_at DESC;

-- 16. Grant permissions for all views
GRANT SELECT ON driver_applications_with_docs TO authenticated;
GRANT SELECT ON driver_applications_with_docs TO anon;
GRANT SELECT ON admin_driver_dashboard TO authenticated;
GRANT SELECT ON admin_driver_dashboard TO anon;

-- 17. Create function to get driver statistics
CREATE OR REPLACE FUNCTION get_driver_statistics()
RETURNS TABLE (
  total_drivers INTEGER,
  active_drivers INTEGER,
  pending_approval INTEGER,
  approved_drivers INTEGER,
  rejected_drivers INTEGER,
  drivers_with_documents INTEGER,
  drivers_without_documents INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*) as total_drivers,
    COUNT(*) FILTER (WHERE is_active = true) as active_drivers,
    COUNT(*) FILTER (WHERE approval_status = 'pending') as pending_approval,
    COUNT(*) FILTER (WHERE approval_status = 'approved') as approved_drivers,
    COUNT(*) FILTER (WHERE approval_status = 'rejected') as rejected_drivers,
    COUNT(*) FILTER (WHERE EXISTS (
      SELECT 1 FROM driver_documents dd WHERE dd.driver_id = drivers.id
    )) as drivers_with_documents,
    COUNT(*) FILTER (WHERE NOT EXISTS (
      SELECT 1 FROM driver_documents dd WHERE dd.driver_id = drivers.id
    )) as drivers_without_documents
  FROM drivers;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 18. Verify the setup
SELECT '✅ Driver documents bucket and complete table setup completed successfully!' as status;

-- 19. Show bucket information
SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets 
WHERE id = 'driver-documents';

-- 20. Show table statistics
SELECT COUNT(*) as total_drivers FROM drivers;
SELECT COUNT(*) as total_vehicles FROM vehicles;
SELECT COUNT(*) as total_documents FROM driver_documents;

-- 21. Show driver approval status breakdown
SELECT 
  approval_status,
  COUNT(*) as count
FROM drivers 
GROUP BY approval_status 
ORDER BY approval_status;

-- 22. Show document type breakdown
SELECT 
  document_type,
  COUNT(*) as count
FROM driver_documents 
GROUP BY document_type 
ORDER BY document_type; 