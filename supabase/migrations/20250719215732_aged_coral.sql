/*
  # Automatic Profile Creation Trigger

  1. New Function
    - `handle_new_user_profile()` - Automatically creates a profile when a new user is created
    - Extracts user metadata from auth.users and inserts into profiles table
    - Handles missing or null metadata gracefully with default values

  2. New Trigger
    - `on_auth_user_created` - Fires after INSERT on auth.users
    - Calls handle_new_user_profile() for each new user
    - Ensures profile is created server-side immediately after user creation

  3. Security
    - Function runs with SECURITY DEFINER to bypass RLS
    - Only creates profiles for newly inserted users
    - Uses safe metadata extraction with null handling
*/

-- Create function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Insert new profile using metadata from auth.users
  INSERT INTO public.profiles (
    id,
    first_name,
    last_name,
    phone_number,
    city,
    province,
    country,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone_number', ''),
    COALESCE(NEW.raw_user_meta_data->>'city', ''),
    COALESCE(NEW.raw_user_meta_data->>'province', ''),
    COALESCE(NEW.raw_user_meta_data->>'country', ''),
    NOW(),
    NOW()
  );
  
  RETURN NEW;
END;
$$;

-- Create trigger to automatically create profile when user is created
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_profile();