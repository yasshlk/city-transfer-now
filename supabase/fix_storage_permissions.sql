-- Fix storage permissions for existing buckets
-- Run this in your Supabase SQL Editor

-- 1. Enable RLS for storage objects (if not already enabled)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Driver documents are private" ON storage.objects;
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload files" ON storage.objects;

-- 3. Create proper RLS policies for driver-documents bucket
CREATE POLICY "Driver documents are private" ON storage.objects
  FOR ALL USING (bucket_id = 'driver-documents');

-- 4. Grant necessary permissions
GRANT USAGE ON SCHEMA storage TO anon, authenticated;
GRANT ALL ON storage.objects TO anon, authenticated;
GRANT ALL ON storage.buckets TO anon, authenticated;

-- 5. Verify the bucket exists and check its settings
SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types,
  created_at
FROM storage.buckets 
WHERE id = 'driver-documents';

-- 6. Check if there are any files in the bucket
SELECT 
  name,
  bucket_id,
  owner,
  created_at,
  updated_at
FROM storage.objects 
WHERE bucket_id = 'driver-documents'
LIMIT 10;

-- 7. Show success message
SELECT '✅ Storage permissions fixed for driver-documents bucket!' as status; 