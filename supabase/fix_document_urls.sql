-- Fix existing document URLs to use file paths instead of full URLs
-- Run this in your Supabase SQL Editor

-- 1. First, let's see what URLs we currently have
SELECT 'Current document URLs:' as info;
SELECT 
  id,
  driver_id,
  document_type,
  file_name,
  file_url,
  uploaded_at
FROM driver_documents 
ORDER BY uploaded_at DESC;

-- 2. Function to extract file path from Supabase URL
CREATE OR REPLACE FUNCTION extract_file_path_from_url(url TEXT)
RETURNS TEXT AS $$
DECLARE
  file_path TEXT;
BEGIN
  -- Handle different URL formats
  IF url LIKE '%/storage/v1/object/public/driver-documents/%' THEN
    -- Extract path after 'driver-documents/'
    file_path := SUBSTRING(url FROM 'driver-documents/(.*)');
  ELSIF url LIKE '%/storage/v1/object/sign/driver-documents/%' THEN
    -- Extract path after 'driver-documents/'
    file_path := SUBSTRING(url FROM 'driver-documents/(.*)');
  ELSIF url LIKE 'licenses/%' OR url LIKE 'identifications/%' OR url LIKE 'test/%' THEN
    -- Already a file path
    file_path := url;
  ELSE
    -- Try to extract from any URL format
    file_path := SUBSTRING(url FROM 'driver-documents/(.*)');
    IF file_path IS NULL THEN
      file_path := url; -- Keep original if we can't extract
    END IF;
  END IF;
  
  RETURN file_path;
END;
$$ LANGUAGE plpgsql;

-- 3. Update existing documents to use file paths
UPDATE driver_documents 
SET file_url = extract_file_path_from_url(file_url)
WHERE file_url LIKE 'http%' OR file_url LIKE 'https%';

-- 4. Show the updated documents
SELECT 'Updated document file paths:' as info;
SELECT 
  id,
  driver_id,
  document_type,
  file_name,
  file_url,
  uploaded_at
FROM driver_documents 
ORDER BY uploaded_at DESC;

-- 5. Clean up the function
DROP FUNCTION IF EXISTS extract_file_path_from_url(TEXT);

-- 6. Verify the fix
SELECT 'Verification - checking for any remaining full URLs:' as info;
SELECT 
  id,
  driver_id,
  document_type,
  file_url
FROM driver_documents 
WHERE file_url LIKE 'http%' OR file_url LIKE 'https%';

-- 7. Show summary
SELECT '=== URL FIX SUMMARY ===' as summary;
SELECT 
  COUNT(*) as total_documents,
  COUNT(*) FILTER (WHERE file_url LIKE 'licenses/%') as license_documents,
  COUNT(*) FILTER (WHERE file_url LIKE 'identifications/%') as id_documents,
  COUNT(*) FILTER (WHERE file_url LIKE 'test/%') as test_documents,
  COUNT(*) FILTER (WHERE file_url NOT LIKE 'licenses/%' AND file_url NOT LIKE 'identifications/%' AND file_url NOT LIKE 'test/%') as other_documents
FROM driver_documents; 