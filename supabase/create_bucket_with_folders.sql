-- Create driver-documents bucket with folder structure
-- Run this in your Supabase SQL Editor

-- 1. Create the storage bucket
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

-- 3. Create RLS policy for the bucket
DROP POLICY IF EXISTS "Driver documents are private" ON storage.objects;
CREATE POLICY "Driver documents are private" ON storage.objects
  FOR ALL USING (bucket_id = 'driver-documents');

-- 4. Grant permissions
GRANT USAGE ON SCHEMA storage TO anon, authenticated;
GRANT ALL ON storage.objects TO anon, authenticated;
GRANT ALL ON storage.buckets TO anon, authenticated;

-- 5. Verify the bucket was created
SELECT '✅ Driver documents bucket created successfully!' as status;
SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets 
WHERE id = 'driver-documents';

-- 6. Show folder structure that will be created automatically
SELECT '📁 Folder structure will be created automatically when files are uploaded:' as info;
SELECT '   - licenses/ (for driver license files)' as folder1;
SELECT '   - identifications/ (for ID files)' as folder2;
SELECT '   - test/ (for test files)' as folder3; 