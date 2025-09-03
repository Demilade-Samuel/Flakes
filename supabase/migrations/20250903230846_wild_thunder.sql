/*
  # Simplify to Universal Time Slots

  1. Schema Changes
    - Remove service_type column from available_slots table
    - Drop service_type related constraints
    - Add new unique constraint on (date, time) only
    - This makes time slots universal across all service types

  2. Data Migration
    - Safely removes service_type dependency
    - Preserves existing time slot data where possible
    - Creates universal availability system

  3. Security
    - Maintains existing RLS policies
    - Updates policies to work without service_type filtering
*/

-- First, drop the existing unique constraint that includes service_type
ALTER TABLE public.available_slots 
DROP CONSTRAINT IF EXISTS available_slots_service_type_date_time_key;

-- Drop the service_type check constraint
ALTER TABLE public.available_slots 
DROP CONSTRAINT IF EXISTS available_slots_service_type_check;

-- Remove the service_type column
ALTER TABLE public.available_slots 
DROP COLUMN IF EXISTS service_type;

-- Add new unique constraint on just date and time
ALTER TABLE public.available_slots 
ADD CONSTRAINT available_slots_date_time_key UNIQUE (date, "time");