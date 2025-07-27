-- Create admin users table with hashed passwords
-- Run this in your Supabase SQL Editor

-- Create admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100),
  role VARCHAR(20) DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for username lookups
CREATE INDEX IF NOT EXISTS idx_admin_users_username ON admin_users(username);
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email);
CREATE INDEX IF NOT EXISTS idx_admin_users_active ON admin_users(is_active);

-- Add RLS policies
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Policy: Only authenticated users can read their own data
CREATE POLICY "Users can view own data" ON admin_users
  FOR SELECT USING (auth.uid()::text = id::text);

-- Policy: Only super admins can insert/update/delete
CREATE POLICY "Super admins can manage users" ON admin_users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE id = auth.uid()::uuid 
      AND role = 'super_admin'
    )
  );

-- Insert default admin user with hashed password
-- Password: citytransfer2025
INSERT INTO admin_users (username, email, password_hash, full_name, role) 
VALUES (
  'admin',
  'admin@citytransfer.com',
  '$2a$10$36fca328df0a9d317711268691727f5b$0d9694958361d0fb85783bdfe613d86649a140141c0c73f33339cbc59f0a3de3985b6094fd31bd4e4cc9866f19f7ea5bc0cfb3c95ff2dc1922d5326a1170793b',
  'System Administrator',
  'super_admin'
) ON CONFLICT (username) DO NOTHING;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_admin_users_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_admin_users_updated_at
  BEFORE UPDATE ON admin_users
  FOR EACH ROW
  EXECUTE FUNCTION update_admin_users_updated_at();

-- Create function to update last_login
CREATE OR REPLACE FUNCTION update_admin_last_login(user_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE admin_users 
  SET last_login = NOW() 
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql;

-- Verify the table was created
SELECT 
  table_name, 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'admin_users' 
ORDER BY ordinal_position; 