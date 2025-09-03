/*
  # Fix is_admin Default Value

  1. Schema Changes
    - Update `profiles` table to set `is_admin` default to `false`
    - Ensure new user registrations are non-admin by default

  2. Data Integrity
    - Update any existing non-admin users who may have been incorrectly set to admin
    - Preserve legitimate admin users (specific admin emails)

  3. Security
    - Maintain existing RLS policies
    - Ensure only authorized emails can have admin privileges
*/

-- Update the default value for is_admin column to false
ALTER TABLE public.profiles 
ALTER COLUMN is_admin SET DEFAULT false;

-- Update existing users to non-admin status, except for the designated admin emails
-- This ensures data consistency for users who may have been incorrectly set as admin
UPDATE public.profiles 
SET is_admin = false 
WHERE id NOT IN (
  SELECT p.id 
  FROM public.profiles p
  INNER JOIN auth.users u ON p.id = u.id
  WHERE u.email IN ('demiladesamuel225@gmail.com', 'admin@flakeservices.com', 'support@flakeservices.com')
);

-- Ensure the designated admin emails have admin privileges
UPDATE public.profiles 
SET is_admin = true 
WHERE id IN (
  SELECT p.id 
  FROM public.profiles p
  INNER JOIN auth.users u ON p.id = u.id
  WHERE u.email IN ('demiladesamuel225@gmail.com', 'admin@flakeservices.com', 'support@flakeservices.com')
);