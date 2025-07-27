# Manual Bucket Creation via Supabase Dashboard

Since the SQL script is having permission issues, let's create the bucket manually through the Supabase Dashboard.

## Step 1: Access Storage in Supabase Dashboard

1. **Go to your Supabase Dashboard**
2. **Navigate to** `Storage` in the left sidebar
3. **Click** `Create a new bucket`

## Step 2: Create the Bucket

Fill in the bucket details:

- **Name**: `driver-documents`
- **Public bucket**: ❌ **Unchecked** (Keep private for security)
- **File size limit**: `5 MB`
- **Allowed MIME types**: 
  - `image/jpeg`
  - `image/png` 
  - `image/jpg`
  - `application/pdf`

## Step 3: Create Folders

After creating the bucket, create these folders:

1. **Click** on the `driver-documents` bucket
2. **Click** `Create folder` and create:
   - `licenses/` (for driver license files)
   - `identifications/` (for ID files)
   - `test/` (for test files)

## Step 4: Set Permissions (Optional)

If you want to set storage policies:

1. **Go to** `Storage` → `Policies`
2. **Select** the `driver-documents` bucket
3. **Add policies** as needed

## Step 5: Test the Bucket

After creating the bucket manually, run this SQL to test:

```sql
-- Test bucket access
SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets 
WHERE id = 'driver-documents';
```

## Alternative: Use Supabase CLI

If you have Supabase CLI installed:

```bash
# Create bucket via CLI
supabase storage create-bucket driver-documents --public false

# Create folders
supabase storage create-folder driver-documents/licenses
supabase storage create-folder driver-documents/identifications
supabase storage create-folder driver-documents/test
```

## Troubleshooting

If the bucket still isn't found after manual creation:

1. **Check bucket name** - Make sure it's exactly `driver-documents` (with hyphen)
2. **Check permissions** - Ensure your app has access to the bucket
3. **Check environment variables** - Verify Supabase URL and keys are correct
4. **Check network** - Ensure your app can reach Supabase

## Next Steps

After creating the bucket manually:

1. **Run the diagnostic script** to verify everything is working
2. **Test file upload** in your application
3. **Check the admin dashboard** to see if files are being stored 