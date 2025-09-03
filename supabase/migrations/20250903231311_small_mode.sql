/*
  # Fix Duplicate Slots and Simplify to Universal Time Slots

  1. Data Cleanup
    - Remove duplicate entries in available_slots table
    - Keep only one entry per (date, time) combination

  2. Schema Changes
    - Remove service_type column from available_slots
    - Add unique constraint on (date, time)
    - Update RLS policies to remove service_type references

  3. Universal Time Slots
    - Each time slot now works for all service types
    - Admin manages availability universally
    - Booking logic handles duration-based slot blocking
*/

-- Step 1: Remove duplicates by keeping only the first occurrence of each (date, time) combination
DELETE FROM available_slots 
WHERE id NOT IN (
  SELECT DISTINCT ON (date, time) id 
  FROM available_slots 
  ORDER BY date, time, created_at ASC
);

-- Step 2: Drop existing constraints that reference service_type
ALTER TABLE available_slots 
DROP CONSTRAINT IF EXISTS available_slots_service_type_date_time_key;

ALTER TABLE available_slots 
DROP CONSTRAINT IF EXISTS available_slots_service_type_check;

-- Step 3: Remove the service_type column
ALTER TABLE available_slots 
DROP COLUMN IF EXISTS service_type;

-- Step 4: Add new unique constraint on (date, time)
ALTER TABLE available_slots 
ADD CONSTRAINT available_slots_date_time_key UNIQUE (date, time);

-- Step 5: Update RLS policies to remove service_type references
-- Drop existing policies
DROP POLICY IF EXISTS "available_slots_select_authenticated" ON available_slots;
DROP POLICY IF EXISTS "available_slots_insert_admin" ON available_slots;
DROP POLICY IF EXISTS "available_slots_update_admin" ON available_slots;
DROP POLICY IF EXISTS "available_slots_delete_admin" ON available_slots;

-- Create new simplified policies
CREATE POLICY "available_slots_select_authenticated"
  ON available_slots
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "available_slots_insert_admin"
  ON available_slots
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = uid() AND profiles.is_admin = true
    )
  );

CREATE POLICY "available_slots_update_admin"
  ON available_slots
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = uid() AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = uid() AND profiles.is_admin = true
    )
  );

CREATE POLICY "available_slots_delete_admin"
  ON available_slots
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = uid() AND profiles.is_admin = true
    )
  );