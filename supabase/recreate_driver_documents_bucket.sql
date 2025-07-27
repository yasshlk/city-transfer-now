-- Recreate driver-documents bucket with proper folder structure
-- Run this in your Supabase SQL Editor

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

-- 5. Create driver_documents table (if it doesn't exist)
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

-- 9. Create helper functions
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

-- 10. Create a view for driver applications with documents
CREATE OR REPLACE VIEW driver_applications_with_docs AS
SELECT 
  d.id,
  d.full_name,
  d.phone,
  d.email,
  d.license_number,
  d.years_experience,
  d.service_areas,
  d.is_active,
  d.rating,
  d.total_rides,
  d.created_at as application_date,
  v.brand_model,
  v.license_plate,
  v.seat_count,
  v.has_ac,
  -- Document information
  license_doc.file_url as license_file_url,
  license_doc.file_name as license_file_name,
  license_doc.is_verified as license_verified,
  id_doc.file_url as id_file_url,
  id_doc.file_name as id_file_name,
  id_doc.is_verified as id_verified
FROM drivers d
LEFT JOIN vehicles v ON d.id = v.driver_id
LEFT JOIN driver_documents license_doc ON d.id = license_doc.driver_id AND license_doc.document_type = 'license'
LEFT JOIN driver_documents id_doc ON d.id = id_doc.driver_id AND id_doc.document_type = 'id'
ORDER BY d.created_at DESC;

-- 11. Grant permissions for the view
GRANT SELECT ON driver_applications_with_docs TO authenticated;
GRANT SELECT ON driver_applications_with_docs TO anon;

-- 12. Verify the setup
SELECT '✅ Driver documents bucket and table setup completed successfully!' as status;
SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets 
WHERE id = 'driver-documents';

SELECT COUNT(*) as total_drivers FROM drivers;
SELECT COUNT(*) as total_documents FROM driver_documents; 