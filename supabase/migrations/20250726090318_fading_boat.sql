/*
  # Fix infinite recursion in RLS policies

  1. Problem
    - Current policies have circular references causing infinite recursion
    - Policies are referencing each other in a loop

  2. Solution
    - Drop all existing policies
    - Create simple, non-recursive policies
    - Use auth.uid() directly without complex joins
    - Separate admin checks from user checks

  3. New Policies
    - Simple user access policies
    - Direct admin access without recursion
    - Clear separation of concerns
*/

-- Drop all existing policies that might cause recursion
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Allow authenticated users to read own bookings and admins to re" ON bookings;
DROP POLICY IF EXISTS "Users can create own bookings" ON bookings;
DROP POLICY IF EXISTS "Users can update own bookings" ON bookings;
DROP POLICY IF EXISTS "Allow admin users to update all bookings" ON bookings;
DROP POLICY IF EXISTS "Allow admin users to delete all bookings" ON bookings;

-- Create simple, non-recursive policies for profiles
CREATE POLICY "profiles_select_own"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create simple, non-recursive policies for bookings
CREATE POLICY "bookings_select_own"
  ON bookings
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "bookings_insert_own"
  ON bookings
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "bookings_update_own"
  ON bookings
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "bookings_delete_own"
  ON bookings
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create separate admin policies using hardcoded admin emails
-- This avoids the circular reference issue
CREATE POLICY "profiles_admin_all_access"
  ON profiles
  FOR ALL
  TO authenticated
  USING (
    auth.jwt() ->> 'email' IN (
      'demiladesamuel225@gmail.com',
      'admin@flakeservices.com',
      'support@flakeservices.com'
    )
  )
  WITH CHECK (
    auth.jwt() ->> 'email' IN (
      'demiladesamuel225@gmail.com',
      'admin@flakeservices.com',
      'support@flakeservices.com'
    )
  );

CREATE POLICY "bookings_admin_all_access"
  ON bookings
  FOR ALL
  TO authenticated
  USING (
    auth.jwt() ->> 'email' IN (
      'demiladesamuel225@gmail.com',
      'admin@flakeservices.com',
      'support@flakeservices.com'
    )
  )
  WITH CHECK (
    auth.jwt() ->> 'email' IN (
      'demiladesamuel225@gmail.com',
      'admin@flakeservices.com',
      'support@flakeservices.com'
    )
  );

-- Ensure corporate_requests table has proper policies
-- (This table doesn't seem to have RLS enabled, but let's make sure)
ALTER TABLE corporate_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "corporate_requests_insert_authenticated"
  ON corporate_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "corporate_requests_admin_access"
  ON corporate_requests
  FOR ALL
  TO authenticated
  USING (
    auth.jwt() ->> 'email' IN (
      'demiladesamuel225@gmail.com',
      'admin@flakeservices.com',
      'support@flakeservices.com'
    )
  )
  WITH CHECK (
    auth.jwt() ->> 'email' IN (
      'demiladesamuel225@gmail.com',
      'admin@flakeservices.com',
      'support@flakeservices.com'
    )
  );