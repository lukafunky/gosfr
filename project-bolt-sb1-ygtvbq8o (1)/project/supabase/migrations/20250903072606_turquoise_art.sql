/*
  # Fix Password Security Vulnerability

  1. Security Fixes
    - Remove the insecure `geslo` column from user_profiles table
    - Update the handle_new_user() function to NOT store passwords
    - Rely solely on Supabase's built-in secure authentication

  2. Changes
    - Drop the `geslo` column completely
    - Update trigger function to only handle safe user metadata
    - Maintain all other profile functionality

  3. Important Notes
    - Supabase's auth.users table already securely stores hashed passwords
    - No need to duplicate password storage in user_profiles
    - This fixes the critical security vulnerability
*/

-- Remove the insecure geslo column from user_profiles
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'geslo'
  ) THEN
    ALTER TABLE user_profiles DROP COLUMN geslo;
  END IF;
END $$;

-- Create secure version of handle_new_user function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  user_full_name TEXT;
BEGIN
  -- Extract only safe metadata (NO PASSWORD DATA)
  user_full_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    NEW.email
  );

  -- Insert user profile WITHOUT any password information
  INSERT INTO public.user_profiles (
    id,
    full_name,
    email,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    user_full_name,
    NEW.email,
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