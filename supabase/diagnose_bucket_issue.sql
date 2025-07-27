-- Diagnostic Script for Bucket Issues
-- Run this in your Supabase SQL Editor to check what's happening

-- 1. Check if storage schema exists and is accessible
SELECT 'Checking storage schema access...' as step;

SELECT 
  schema_name,
  schema_owner
FROM information_schema.schemata 
WHERE schema_name = 'storage';

-- 2. Check if storage.buckets table exists
SELECT 'Checking storage.buckets table...' as step;

SELECT 
  table_name,
  table_schema
FROM information_schema.tables 
WHERE table_schema = 'storage' AND table_name = 'buckets';

-- 3. Check current buckets
SELECT 'Current buckets in storage:' as step;

SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types,
  created_at
FROM storage.buckets
ORDER BY created_at DESC;

-- 4. Try to create the bucket with explicit error handling
SELECT 'Attempting to create driver-documents bucket...' as step;

DO $$
BEGIN
  -- Try to insert the bucket
  INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  VALUES (
    'driver-documents',
    'driver-documents',
    false,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
  );
  
  RAISE NOTICE 'Bucket created successfully';
EXCEPTION
  WHEN unique_violation THEN
    RAISE NOTICE 'Bucket already exists';
  WHEN OTHERS THEN
    RAISE NOTICE 'Error creating bucket: %', SQLERRM;
END $$;

-- 5. Verify bucket was created
SELECT 'Verifying bucket creation...' as step;

SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets 
WHERE id = 'driver-documents';

-- 6. Check storage permissions
SELECT 'Checking storage permissions...' as step;

SELECT 
  grantee,
  privilege_type,
  is_grantable
FROM information_schema.role_table_grants 
WHERE table_schema = 'storage' 
AND table_name = 'buckets'
AND grantee IN ('anon', 'authenticated', 'service_role');

-- 7. Check if we can access storage.objects
SELECT 'Checking storage.objects access...' as step;

SELECT 
  table_name,
  table_schema
FROM information_schema.tables 
WHERE table_schema = 'storage' AND table_name = 'objects';

-- 8. Try to list files in the bucket (this will test actual access)
SELECT 'Testing bucket access by listing files...' as step;

-- This will show if we can actually access the bucket
SELECT 
  name,
  bucket_id,
  created_at
FROM storage.objects 
WHERE bucket_id = 'driver-documents'
LIMIT 5;

-- 9. Check if driver_documents table exists
SELECT 'Checking driver_documents table...' as step;

SELECT 
  table_name,
  table_schema
FROM information_schema.tables 
WHERE table_schema = 'public' AND table_name = 'driver_documents';

-- 10. Summary
SELECT '=== DIAGNOSTIC SUMMARY ===' as summary;

SELECT 
  'Storage Schema' as component,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'storage') 
    THEN '✅ EXISTS' 
    ELSE '❌ MISSING' 
  END as status;

SELECT 
  'Storage Buckets Table' as component,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'storage' AND table_name = 'buckets') 
    THEN '✅ EXISTS' 
    ELSE '❌ MISSING' 
  END as status;

SELECT 
  'driver-documents Bucket' as component,
  CASE 
    WHEN EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'driver-documents') 
    THEN '✅ EXISTS' 
    ELSE '❌ MISSING' 
  END as status;

SELECT 
  'driver_documents Table' as component,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'driver_documents') 
    THEN '✅ EXISTS' 
    ELSE '❌ MISSING' 
  END as status; 