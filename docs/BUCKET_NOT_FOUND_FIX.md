# 🚨 Fix: "Bucket not found" Error

## ❌ Error Message
```
{"statusCode":"404","error":"Bucket not found","message":"Bucket not found"}
```

## 🔍 What This Means
The `driver-documents` storage bucket doesn't exist in your Supabase project. This happens when:
- The storage bucket was never created
- The bucket was deleted accidentally
- You're using a different Supabase project

## ✅ Quick Fix

### Step 1: Go to Supabase Dashboard
1. Visit [supabase.com](https://supabase.com)
2. Sign in to your account
3. Select your project (`city-transfer-now`)

### Step 2: Open SQL Editor
1. Click "SQL Editor" in the left sidebar
2. Click "New query"

### Step 3: Run the Setup Script
Copy and paste this entire script:

```sql
-- Complete Storage and Driver Documents Setup
-- Run this in your Supabase SQL Editor to fix the "Bucket not found" error

-- 1. Create storage bucket for driver documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'driver-documents',
  'driver-documents',
  false, -- Private bucket for security
  5242880, -- 5MB file size limit
  ARRAY['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
) ON CONFLICT (id) DO NOTHING;

-- 2. Create driver_documents table (if it doesn't exist)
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

-- 3. Create indexes for driver_documents
CREATE INDEX IF NOT EXISTS idx_driver_documents_driver_id ON driver_documents(driver_id);
CREATE INDEX IF NOT EXISTS idx_driver_documents_type ON driver_documents(document_type);
CREATE INDEX IF NOT EXISTS idx_driver_documents_verified ON driver_documents(is_verified);

-- 4. Enable RLS for driver_documents
ALTER TABLE driver_documents ENABLE ROW LEVEL SECURITY;

-- 5. Create policies for driver_documents
CREATE POLICY IF NOT EXISTS "Users can view documents" ON driver_documents FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Service role can manage documents" ON driver_documents FOR ALL USING (auth.role() = 'service_role');

-- 6. Enable RLS for storage objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 7. Create RLS policy for storage
CREATE POLICY IF NOT EXISTS "Driver documents are private" ON storage.objects
  FOR ALL USING (bucket_id = 'driver-documents');

-- 8. Grant necessary permissions
GRANT USAGE ON SCHEMA storage TO anon, authenticated;
GRANT ALL ON storage.objects TO anon, authenticated;
GRANT ALL ON storage.buckets TO anon, authenticated;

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

-- 10. Verify setup
SELECT '✅ Complete storage setup completed successfully!' as status;
SELECT COUNT(*) as total_drivers FROM drivers;
SELECT COUNT(*) as total_documents FROM driver_documents;
SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets 
WHERE id = 'driver-documents';
```

### Step 4: Click "Run"
Click the "Run" button to execute the script.

### Step 5: Verify Success
You should see:
- ✅ "Complete storage setup completed successfully!"
- Your driver count
- Your document count (should be 0 if new)
- Bucket details showing `driver-documents`

## 🔧 Alternative: Manual Bucket Creation

If the SQL script doesn't work, create the bucket manually:

### Step 1: Go to Storage
1. In Supabase Dashboard, click "Storage" in the left sidebar
2. Click "New bucket"

### Step 2: Create Bucket
- **Name**: `driver-documents`
- **Public bucket**: **Unchecked** (keep private)
- **File size limit**: `5242880` (5MB)
- **Allowed MIME types**: `image/jpeg,image/png,image/jpg,application/pdf`

### Step 3: Create RLS Policies
Go back to SQL Editor and run:

```sql
-- Enable RLS for storage
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Create policy for driver documents
CREATE POLICY "Driver documents are private" ON storage.objects
  FOR ALL USING (bucket_id = 'driver-documents');

-- Grant permissions
GRANT USAGE ON SCHEMA storage TO anon, authenticated;
GRANT ALL ON storage.objects TO anon, authenticated;
GRANT ALL ON storage.buckets TO anon, authenticated;
```

## 🧪 Test the Fix

After creating the bucket:

1. **Go to your Admin panel**: `/admin`
2. **Click "Test File Upload"** in the sidebar
3. **Click "Test Storage Access"** - should show ✅
4. **Upload a test file** - should work without errors

## 🚨 Still Having Issues?

### Check Environment Variables
Make sure your `.env.local` file has the correct Supabase URL:

```bash
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### Verify Project
Make sure you're using the correct Supabase project:
1. Check the URL in your `.env.local` file
2. Verify it matches your project in Supabase Dashboard

### Check Project Status
1. Go to Supabase Dashboard
2. Make sure your project is active (not paused)
3. Check if there are any billing issues

## ✅ Success Indicators

You'll know it's fixed when:
- ✅ "Test Storage Access" shows success
- ✅ File uploads work without errors
- ✅ Uploaded files are accessible via links
- ✅ No more "Bucket not found" errors

## 📞 Need Help?

If you're still getting the error after following these steps:
1. Check the browser console for more detailed error messages
2. Verify your Supabase project is active
3. Make sure you're using the correct project URL and keys 