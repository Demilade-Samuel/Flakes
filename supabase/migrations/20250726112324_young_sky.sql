/*
  # Fix is_admin default value

  1. Changes
    - Ensure is_admin column defaults to false for new users
    - Update any existing users who shouldn't be admin to false
    - Only keep specific admin users as true

  2. Security
    - Ensures new users are not accidentally granted admin privileges
*/

-- First, set all users to non-admin except the specific admin email
UPDATE profiles 
SET is_admin = false 
WHERE id NOT IN (
  SELECT id FROM auth.users WHERE email = 'demiladesamuel225@gmail.com'
);

-- Ensure the column has the correct default value
ALTER TABLE profiles 
ALTER COLUMN is_admin SET DEFAULT false;

-- Make sure the specific admin user is set to admin if they exist
UPDATE profiles 
SET is_admin = true 
WHERE id IN (
  SELECT id FROM auth.users WHERE email = 'demiladesamuel225@gmail.com'
);