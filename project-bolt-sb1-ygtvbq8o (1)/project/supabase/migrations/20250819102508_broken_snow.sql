/*
  # Fix Geslo Saving to Database

  1. Updates
    - Fix the trigger function to properly save geslo from user metadata
    - Handle both 'password' and 'geslo' keys in raw_user_meta_data
    - Add better error handling and logging

  2. Security
    - Maintains existing RLS policies
    - Uses SECURITY DEFINER for proper permissions
*/

-- Drop existing trigger and function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Create updated function to handle geslo saving
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  user_password TEXT;
  user_full_name TEXT;
BEGIN
  -- Extract password from metadata (try both 'password' and 'geslo' keys)
  user_password := COALESCE(
    NEW.raw_user_meta_data->>'password',
    NEW.raw_user_meta_data->>'geslo'
  );
  
  -- Extract full name from metadata
  user_full_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    NEW.email
  );

  -- Insert user profile with geslo
  INSERT INTO public.user_profiles (
    id,
    full_name,
    email,
    geslo,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    user_full_name,
    NEW.email,
    user_password,
    NOW(),
    NOW()
  );

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't prevent user creation
    RAISE WARNING 'Error creating user profile: %', SQLERRM;
    RETURN NEW;
END;
$$;

-- Create trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();