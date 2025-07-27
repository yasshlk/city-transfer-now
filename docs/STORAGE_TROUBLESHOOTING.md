# 🔧 Storage Upload Troubleshooting Guide

## 🚨 Issue: "Failed to upload license file"

This error occurs when the Supabase storage bucket is not properly set up or configured. Here's how to fix it:

## 🔍 Step 1: Test Storage Access

1. Go to your driver registration page (`/driver-registration`)
2. In the "Test REAL Supabase Driver Registration" section
3. Click **"📁 Test Storage"** button
4. Check the result message

### ✅ If Storage Test Passes:
- Storage bucket is properly configured
- File uploads should work
- Try the registration test again

### ❌ If Storage Test Fails:
- Storage bucket is not set up
- Continue to Step 2

## 🗄️ Step 2: Set Up Storage Bucket

### Option A: Run the Setup Script (Recommended)

1. **Go to your Supabase Dashboard**
   - Visit [supabase.com](https://supabase.com)
   - Sign in to your account
   - Select your project

2. **Open SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New query"

3. **Run the Setup Script**
   - Copy the entire contents of `supabase/setup_driver_documents_only.sql`
   - Paste it into the SQL editor
   - Click "Run" to execute the script

4. **Verify Setup**
   - You should see: "Driver documents setup completed successfully!"
   - Check that the counts show your existing drivers

### Option B: Manual Storage Setup

If the script doesn't work, manually create the storage bucket:

1. **Go to Storage in Supabase Dashboard**
   - Click "Storage" in the left sidebar

2. **Create New Bucket**
   - Click "New bucket"
   - Name: `driver-documents`
   - Public bucket: **Unchecked** (keep private)
   - File size limit: `5242880` (5MB)
   - Allowed MIME types: `image/jpeg,image/png,image/jpg,application/pdf`

3. **Set Up RLS Policies**
   - Go to SQL Editor
   - Run this SQL:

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

## 🔍 Step 3: Test Again

After setting up the storage bucket:

1. **Test Storage Access**
   - Click "📁 Test Storage" button
   - Should show: "✅ Storage bucket access successful!"

2. **Test Registration**
   - Click "🚖 Test Real Registration" button
   - Should complete successfully with file uploads

## 🚨 Common Error Messages

### "Storage access failed: The resource was not found"
- **Cause**: Storage bucket doesn't exist
- **Solution**: Run the setup script or create bucket manually

### "Storage access failed: Insufficient permissions"
- **Cause**: RLS policies not set up
- **Solution**: Run the RLS policy SQL commands

### "File upload failed: Invalid file type"
- **Cause**: File type not allowed
- **Solution**: Check file is JPEG, PNG, or PDF

### "File upload failed: File too large"
- **Cause**: File exceeds 5MB limit
- **Solution**: Compress or resize the file

## 🔧 Advanced Troubleshooting

### Check Environment Variables
Make sure your `.env` file has:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Check Supabase Project Status
1. Go to Supabase Dashboard
2. Check if your project is active
3. Verify the URL and keys match your `.env` file

### Check Browser Console
1. Open browser developer tools (F12)
2. Go to Console tab
3. Look for detailed error messages
4. Check Network tab for failed requests

## 📞 Still Having Issues?

If you're still experiencing problems:

1. **Check the detailed logs** in the browser console
2. **Verify your Supabase project** is active and accessible
3. **Test with a smaller file** (under 1MB)
4. **Try a different file format** (JPEG instead of PNG)

## 🎯 Quick Fix Checklist

- [ ] Supabase project is active
- [ ] Environment variables are set correctly
- [ ] Storage bucket `driver-documents` exists
- [ ] RLS policies are configured
- [ ] File is under 5MB
- [ ] File type is allowed (JPEG, PNG, PDF)
- [ ] Storage test passes
- [ ] Database connection test passes

Once all items are checked, the file upload should work! 🚀 