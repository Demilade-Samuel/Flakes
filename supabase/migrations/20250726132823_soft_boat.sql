/*
  # Create available_slots table for admin availability management

  1. New Tables
    - `available_slots`
      - `id` (uuid, primary key)
      - `service_type` (text, constrained to valid service types)
      - `date` (date, not null)
      - `time` (text, not null)
      - `is_available` (boolean, default true)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `available_slots` table
    - Add policy for all authenticated users to read available slots
    - Add policies for admins only to insert, update, and delete slots

  3. Constraints
    - Unique constraint on (service_type, date, time) to prevent duplicates
    - Check constraint on service_type for valid values
*/

CREATE TABLE IF NOT EXISTS available_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_type text NOT NULL CHECK (service_type IN ('individual', 'group', 'exam', 'corporate')),
  date date NOT NULL,
  time text NOT NULL,
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  UNIQUE(service_type, date, time)
);

ALTER TABLE available_slots ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read available slots
CREATE POLICY "available_slots_select_authenticated"
  ON available_slots
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow only admins to insert available slots
CREATE POLICY "available_slots_insert_admin"
  ON available_slots
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.is_admin = true
    )
  );

-- Allow only admins to update available slots
CREATE POLICY "available_slots_update_admin"
  ON available_slots
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.is_admin = true
    )
  );

-- Allow only admins to delete available slots
CREATE POLICY "available_slots_delete_admin"
  ON available_slots
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.is_admin = true
    )
  );