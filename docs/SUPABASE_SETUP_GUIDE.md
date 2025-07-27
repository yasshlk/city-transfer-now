# 🚖 Supabase Setup Guide for Driver Registration

This guide will help you set up your Supabase database to work with the driver registration system.

## 📋 Prerequisites

1. **Supabase Project**: You need a Supabase project (local or cloud)
2. **Environment Variables**: Make sure your `.env.local` file has the correct Supabase credentials
3. **Database Access**: Access to your Supabase SQL editor

## 🔧 Step 1: Environment Variables

Make sure your `.env.local` file contains:

```bash
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your-publishable-key-here
```

## 🗄️ Step 2: Database Setup

### Option A: Using Supabase CLI (Recommended)

If you have Docker running and Supabase CLI installed:

```bash
# Start local Supabase
npx supabase start

# Apply migrations
npx supabase db push
```

### Option B: Manual SQL Setup (Recommended for your case)

Since your existing drivers table doesn't have file upload fields, use this approach:

1. Go to your Supabase Dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of `supabase/setup_driver_documents_only.sql`
4. Run the script

This will create a separate `driver_documents` table without modifying your existing `drivers` table.

## 📁 Step 3: Storage Bucket Setup

The setup script will create a storage bucket called `driver-documents`. If you need to create it manually:

1. Go to Storage in your Supabase Dashboard
2. Create a new bucket called `driver-documents`
3. Set it as **private** (not public)
4. Set file size limit to 5MB
5. Allow file types: `image/jpeg`, `image/png`, `image/jpg`, `application/pdf`

## 🔐 Step 4: Row Level Security (RLS)

The setup script will create RLS policies. If you need to create them manually:

```sql
-- Enable RLS on drivers table
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own drivers" ON drivers
  FOR SELECT USING (true);

CREATE POLICY "Service role can manage drivers" ON drivers
  FOR ALL USING (auth.role() = 'service_role');

-- Storage policies
CREATE POLICY "Driver documents are private" ON storage.objects
  FOR ALL USING (bucket_id = 'driver-documents');
```

## 🧪 Step 5: Testing the Setup

1. **Start your development server**:
   ```bash
   npm run dev
   ```

2. **Navigate to the driver registration page**:
   ```
   http://localhost:8081/driver-registration
   ```

3. **Test the connection**:
   - Scroll down to the "Test REAL Supabase Driver Registration" section
   - Click "🔗 Test Connection" to verify database connectivity
   - If successful, you'll see "Supabase connection successful!"

4. **Test driver registration**:
   - Click "🚖 Test Real Registration" to create a test driver
   - This will create real records in your database
   - Check the results to see the created driver and vehicle IDs

## 📊 Step 6: Verify Database Tables

After running the setup, you should have these tables:

### `drivers` table (Your existing table - unchanged)
- `id` (SERIAL PRIMARY KEY)
- `full_name` (TEXT NOT NULL)
- `phone` (TEXT NOT NULL)
- `email` (TEXT)
- `license_number` (TEXT UNIQUE NOT NULL)
- `years_experience` (INTEGER)
- `languages` (TEXT[])
- `service_areas` (TEXT[])
- `is_active` (BOOLEAN DEFAULT TRUE)
- `rating` (DECIMAL(3,2) DEFAULT 5.00)
- `total_rides` (INTEGER DEFAULT 0)
- `created_at` (TIMESTAMP WITH TIME ZONE DEFAULT NOW())
- `updated_at` (TIMESTAMP WITH TIME ZONE DEFAULT NOW())

### `driver_documents` table (NEW - for file storage)
- `id` (SERIAL PRIMARY KEY)
- `driver_id` (INTEGER REFERENCES drivers(id))
- `document_type` (TEXT - 'license', 'id', 'other')
- `file_name` (TEXT NOT NULL)
- `file_url` (TEXT NOT NULL)
- `file_size` (INTEGER)
- `mime_type` (TEXT)
- `uploaded_at` (TIMESTAMP WITH TIME ZONE DEFAULT NOW())
- `is_verified` (BOOLEAN DEFAULT FALSE)
- `verified_by` (TEXT)
- `verified_at` (TIMESTAMP WITH TIME ZONE)
- `notes` (TEXT)

### `vehicles` table
- `id` (SERIAL PRIMARY KEY)
- `driver_id` (INTEGER REFERENCES drivers(id))
- `brand_model` (TEXT NOT NULL)
- `license_plate` (TEXT UNIQUE NOT NULL)
- `seat_count` (INTEGER NOT NULL DEFAULT 4)
- `has_ac` (BOOLEAN DEFAULT TRUE)
- `vehicle_type` (TEXT DEFAULT 'sedan')
- `is_active` (BOOLEAN DEFAULT TRUE)
- `created_at` (TIMESTAMP WITH TIME ZONE DEFAULT NOW())
- `updated_at` (TIMESTAMP WITH TIME ZONE DEFAULT NOW())

## 🔍 Step 7: Admin Views and Functions

The setup creates these helpful views and functions:

### `driver_applications_with_docs` view
Shows all drivers with their vehicle information and document details.

### `add_driver_document()` function
Adds a new document record for a driver.

### `get_driver_documents()` function
Gets all documents for a specific driver.

### `verify_driver_document()` function
Marks a document as verified by an admin.

## 🚨 Troubleshooting

### Common Issues:

1. **"Supabase client not initialized"**
   - Check your environment variables
   - Make sure `.env.local` is in the project root
   - Restart your development server

2. **"Failed to upload license file"**
   - Check if the `driver-documents` bucket exists
   - Verify storage permissions
   - Check file size (should be under 5MB)

3. **"Driver insertion failed"**
   - Check if the `drivers` table exists
   - Verify RLS policies
   - Check for duplicate license numbers

4. **"Vehicle insertion failed"**
   - Check if the `vehicles` table exists
   - Verify foreign key constraints
   - Check for duplicate license plates

### Debug Steps:

1. **Check environment variables**:
   ```bash
   echo $VITE_SUPABASE_URL
   echo $VITE_SUPABASE_ANON_KEY
   ```

2. **Test Supabase connection**:
   - Use the "Test Connection" button in the test component
   - Check browser console for errors

3. **Check database tables**:
   ```sql
   SELECT * FROM drivers LIMIT 5;
   SELECT * FROM vehicles LIMIT 5;
   ```

4. **Check storage bucket**:
   ```sql
   SELECT * FROM storage.buckets WHERE id = 'driver-documents';
   ```

## ✅ Success Indicators

You'll know everything is working when:

1. ✅ "Test Connection" shows "Supabase connection successful!"
2. ✅ "Test Real Registration" creates a driver and vehicle successfully
3. ✅ You can see the created records in your Supabase dashboard
4. ✅ Files are uploaded to the storage bucket
5. ✅ The main driver registration form works without errors

## 🎯 Next Steps

Once the setup is complete:

1. **Remove test components**: Delete or comment out the test components from `src/pages/DriverRegistration.tsx`
2. **Test the main form**: Use the actual driver registration form
3. **Set up admin interface**: Create an admin panel to manage driver applications
4. **Configure notifications**: Set up email/WhatsApp notifications for new applications

## 📞 Support

If you encounter issues:

1. Check the browser console for error messages
2. Verify all environment variables are set correctly
3. Ensure your Supabase project is active and accessible
4. Check the Supabase logs in your dashboard

---

**🎉 Congratulations!** Your driver registration system is now ready to store data in Supabase! 🚖 