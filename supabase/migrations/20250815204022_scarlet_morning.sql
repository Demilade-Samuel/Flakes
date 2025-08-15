/*
  # Fix RLS Policies - Final Version

  1. Policy Management
    - Safely drop existing policies using IF EXISTS
    - Create new non-recursive policies for profiles and bookings
    - Add admin access policies using hardcoded email addresses

  2. Security Updates
    - Enable RLS on corporate_requests table
    - Create policies for authenticated users and admin access
    - Avoid circular references in policy definitions

  3. Tables Affected
    - profiles: User profile data with own-data access and admin override
    - bookings: Booking records with user ownership and admin access
    - corporate_requests: Corporate training requests with admin management
*/

-- Drop all existing policies safely
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Allow authenticated users to read own bookings and admins to re" ON bookings;
DROP POLICY IF EXISTS "Users can create own bookings" ON bookings;
DROP POLICY IF EXISTS "Users can update own bookings" ON bookings;
DROP POLICY IF EXISTS "Allow admin users to update all bookings" ON bookings;
DROP POLICY IF EXISTS "Allow admin users to delete all bookings" ON bookings;
DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
DROP POLICY IF EXISTS "bookings_select_own" ON bookings;
DROP POLICY IF EXISTS "bookings_insert_own" ON bookings;
DROP POLICY IF EXISTS "bookings_update_own" ON bookings;
DROP POLICY IF EXISTS "bookings_delete_own" ON bookings;
DROP POLICY IF EXISTS "profiles_admin_all_access" ON profiles;
DROP POLICY IF EXISTS "bookings_admin_all_access" ON bookings;
DROP POLICY IF EXISTS "corporate_requests_insert_authenticated" ON corporate_requests;
DROP POLICY IF EXISTS "corporate_requests_admin_access" ON corporate_requests;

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
CREATE POLICY "profiles_admin_all_access"
  ON profiles
  FOR ALL
  TO authenticated
  USING (
    (auth.jwt() ->> 'email') = ANY (ARRAY[
      'demiladesamuel225@gmail.com',
      'admin@flakeservices.com',
      'support@flakeservices.com'
    ])
  )
  WITH CHECK (
    (auth.jwt() ->> 'email') = ANY (ARRAY[
      'demiladesamuel225@gmail.com',
      'admin@flakeservices.com',
      'support@flakeservices.com'
    ])
  );

CREATE POLICY "bookings_admin_all_access"
  ON bookings
  FOR ALL
  TO authenticated
  USING (
    (auth.jwt() ->> 'email') = ANY (ARRAY[
      'demiladesamuel225@gmail.com',
      'admin@flakeservices.com',
      'support@flakeservices.com'
    ])
  )
  WITH CHECK (
    (auth.jwt() ->> 'email') = ANY (ARRAY[
      'demiladesamuel225@gmail.com',
      'admin@flakeservices.com',
      'support@flakeservices.com'
    ])
  );

-- Ensure corporate_requests table has proper policies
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
    (auth.jwt() ->> 'email') = ANY (ARRAY[
      'demiladesamuel225@gmail.com',
      'admin@flakeservices.com',
      'support@flakeservices.com'
    ])
  )
  WITH CHECK (
    (auth.jwt() ->> 'email') = ANY (ARRAY[
      'demiladesamuel225@gmail.com',
      'admin@flakeservices.com',
      'support@flakeservices.com'
    ])
  );