/*
  # Fix RLS policies for admin functionality

  1. Security Updates
    - Update profiles RLS policy to allow users to read their own is_admin status
    - Ensure admin users can read all profiles when needed
  
  2. Admin Management
    - Add function to safely update admin status
    - Ensure proper permissions for admin operations
*/

-- Update the existing RLS policy to allow users to read their own admin status
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;

CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    (auth.uid() = id) OR 
    (EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.is_admin = true
    ))
  );

-- Create a function to safely update admin status (only existing admins can do this)
CREATE OR REPLACE FUNCTION update_admin_status(user_id uuid, new_admin_status boolean)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_user_is_admin boolean;
BEGIN
  -- Check if the current user is an admin
  SELECT is_admin INTO current_user_is_admin
  FROM profiles
  WHERE id = auth.uid();
  
  -- Only allow if current user is admin
  IF current_user_is_admin = true THEN
    UPDATE profiles
    SET is_admin = new_admin_status
    WHERE id = user_id;
    
    RETURN true;
  ELSE
    RETURN false;
  END IF;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_admin_status TO authenticated;

-- Ensure your email is set as admin (replace with your actual user ID)
-- You can find your user ID by running: SELECT id FROM auth.users WHERE email = 'demiladesamuel225@gmail.com';
UPDATE profiles 
SET is_admin = true 
WHERE id IN (
  SELECT id FROM auth.users WHERE email = 'demiladesamuel225@gmail.com'
);