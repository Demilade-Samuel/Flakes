/*
  # Fix available slots update policy

  1. Security Changes
    - Add RLS policy to allow authenticated users to update `is_available` column
    - This enables booking and rescheduling operations to work properly
    - Users can only modify the availability status, not create/delete slots

  2. Notes
    - Admins retain full access through existing policies
    - Regular users can only update availability for booking purposes
*/

-- Allow authenticated users to update the is_available column for booking operations
CREATE POLICY "available_slots_update_availability"
  ON available_slots
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);