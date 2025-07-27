-- Add driver approval system fields to drivers table
-- Run this in your Supabase SQL Editor

-- Add the new approval columns
ALTER TABLE drivers
ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS approved_by TEXT;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_drivers_approval_status ON drivers(approval_status);
CREATE INDEX IF NOT EXISTS idx_drivers_approved_at ON drivers(approved_at);

-- Add comments for documentation
COMMENT ON COLUMN drivers.approval_status IS 'Driver approval status: pending, approved, or rejected';
COMMENT ON COLUMN drivers.rejection_reason IS 'Reason for rejection if driver was rejected';
COMMENT ON COLUMN drivers.approved_at IS 'Timestamp when driver was approved/rejected';
COMMENT ON COLUMN drivers.approved_by IS 'Admin user who approved/rejected the driver';

-- Update existing drivers to have 'approved' status if they are active
UPDATE drivers 
SET approval_status = 'approved', 
    approved_at = created_at,
    approved_by = 'System'
WHERE is_active = true AND approval_status = 'pending';

-- Verify the changes
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'drivers'
AND column_name IN ('approval_status', 'rejection_reason', 'approved_at', 'approved_by')
ORDER BY column_name; 