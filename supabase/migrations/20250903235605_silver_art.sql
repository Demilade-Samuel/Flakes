/*
  # Fix Availability for Existing Bookings

  1. Problem
    - Existing bookings were made before the universal slot system
    - Their time slots are still showing as available in available_slots table
    - This allows double booking of the same time slot

  2. Solution
    - Update available_slots table to mark all currently booked times as unavailable
    - This ensures existing bookings are properly reflected in the availability system

  3. Process
    - Find all upcoming bookings (not cancelled)
    - For each booking, update the corresponding available_slots record
    - Set is_available = false for those time slots
*/

-- Update available_slots to mark booked times as unavailable
UPDATE available_slots 
SET is_available = false 
WHERE (date, time) IN (
  SELECT DISTINCT date, time 
  FROM bookings 
  WHERE status = 'upcoming'
);

-- Log the number of slots that were updated
DO $$
DECLARE
  updated_count INTEGER;
BEGIN
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RAISE NOTICE 'Updated % available slots to unavailable based on existing bookings', updated_count;
END $$;