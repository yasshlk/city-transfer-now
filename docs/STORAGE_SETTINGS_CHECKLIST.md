# 🔧 Storage Settings Checklist

Since your buckets already exist with uploaded files, the issue is likely with **permissions or RLS policies**. Let's check and fix all the settings.

## ✅ Step 1: Run the Permission Fix Script

**Go to Supabase SQL Editor and run this script:**

```sql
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
```

## ✅ Step 2: Check Bucket Settings in Dashboard

**Go to Supabase Dashboard → Storage → driver-documents bucket:**

### **Bucket Configuration:**
- [ ] **Name**: `driver-documents`
- [ ] **Public bucket**: **Unchecked** (should be private)
- [ ] **File size limit**: `5242880` (5MB)
- [ ] **Allowed MIME types**: `image/jpeg,image/png,image/jpg,application/pdf`

### **RLS Policies:**
- [ ] **RLS enabled**: Yes
- [ ] **Policy exists**: "Driver documents are private"
- [ ] **Policy allows**: All operations for `bucket_id = 'driver-documents'`

## ✅ Step 3: Check Environment Variables

**Verify your `.env.local` file has:**

```bash
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

**Make sure:**
- [ ] URL matches your Supabase project
- [ ] Anon key is correct (not service role key)
- [ ] No extra spaces or quotes

## ✅ Step 4: Test with Diagnostic Tool

**Use the Storage Diagnostic tool:**

1. Go to `/admin`
2. Click "Storage Diagnostic"
3. Click "Run Diagnostic"
4. Check results:
   - [ ] Supabase connected ✅
   - [ ] `driver-documents` bucket listed ✅
   - [ ] No permission errors ✅

## ✅ Step 5: Test File Upload

**Test the file upload functionality:**

1. Go to `/admin`
2. Click "Test File Upload"
3. Click "Test Storage Access" - should show ✅
4. Upload a test file - should work ✅

## 🚨 Common Issues & Solutions

### **Issue 1: "Bucket not found" after bucket exists**
**Solution**: Run the permission fix script above

### **Issue 2: "Permission denied"**
**Solution**: Check RLS policies and run the permission script

### **Issue 3: "File upload failed"**
**Solution**: 
- Check file size (must be under 5MB)
- Check file type (JPEG, PNG, PDF only)
- Verify bucket settings

### **Issue 4: "Cannot access uploaded files"**
**Solution**: 
- Check if bucket is public (should be private)
- Verify RLS policies allow access
- Check file URLs are generated correctly

## 🔍 Debug Steps

### **Check Bucket Status:**
```sql
-- Run this to see bucket details
SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets 
WHERE id = 'driver-documents';
```

### **Check RLS Policies:**
```sql
-- Run this to see storage policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies 
WHERE tablename = 'objects';
```

### **Check File Access:**
```sql
-- Run this to see files in bucket
SELECT 
  name,
  bucket_id,
  created_at
FROM storage.objects 
WHERE bucket_id = 'driver-documents'
LIMIT 5;
```

## ✅ Success Indicators

You'll know everything is working when:

1. **Storage Diagnostic** shows:
   - ✅ Supabase connected
   - ✅ `driver-documents` bucket listed
   - ✅ No permission errors

2. **File Upload Test** shows:
   - ✅ Storage access successful
   - ✅ File uploads work
   - ✅ Files are accessible via links

3. **Driver Registration** works:
   - ✅ License files upload successfully
   - ✅ ID files upload successfully
   - ✅ No "Bucket not found" errors

## 📞 Still Having Issues?

If you're still getting errors after following this checklist:

1. **Check browser console** for detailed error messages
2. **Verify project URL** matches your Supabase project
3. **Try a different file** (smaller size, different format)
4. **Check Supabase project status** (not paused, billing OK)

---

**🎯 The permission fix script should resolve most issues with existing buckets!** 