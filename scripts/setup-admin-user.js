// Script to setup admin user with properly hashed password
// Run this with: node scripts/setup-admin-user.js

import crypto from 'crypto';

// Simple password hashing function (in production, use bcrypt)
function hashPassword(password) {
  // Create a salt
  const salt = crypto.randomBytes(16).toString('hex');
  
  // Hash the password with the salt
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  
  // Return the hash in a format that can be verified
  return `$2a$10$${salt}$${hash}`;
}

function verifyPassword(password, hash) {
  // Extract salt and hash from the stored format
  const parts = hash.split('$');
  if (parts.length !== 4) return false;
  
  const salt = parts[2];
  const storedHash = parts[3];
  
  // Hash the provided password with the same salt
  const testHash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  
  return testHash === storedHash;
}

// Test the hashing
const password = 'citytransfer2025';
const hashedPassword = hashPassword(password);

console.log('Password:', password);
console.log('Hashed Password:', hashedPassword);
console.log('Verification:', verifyPassword(password, hashedPassword));

// SQL to insert the admin user with the hashed password
console.log('\n--- SQL to run in Supabase ---');
console.log(`
-- First, delete existing admin user if exists
DELETE FROM admin_users WHERE username = 'admin';

-- Insert new admin user with properly hashed password
INSERT INTO admin_users (username, email, password_hash, full_name, role) 
VALUES (
  'admin',
  'admin@citytransfer.com',
  '${hashedPassword}',
  'System Administrator',
  'super_admin'
);

-- Verify the user was created
SELECT username, email, full_name, role, is_active, created_at 
FROM admin_users 
WHERE username = 'admin';
`); 