/*
  # Ensure All Users Have User Profiles

  ## Problem
  After changing the foreign key constraint on social_posts.user_id to reference
  user_profiles(id) instead of auth.users(id), some users may not have corresponding
  user_profiles records, causing foreign key constraint violations.

  ## Solution
  1. Create missing user_profiles records for all existing auth.users
  2. Verify the handle_new_user() trigger is properly configured
  3. Ensure the trigger has correct permissions

  ## Changes
  1. Insert missing user_profiles for all auth.users without profiles
  2. Recreate the handle_new_user() function with proper error handling
  3. Recreate the trigger to ensure it's active
  4. Add a helper function to check and create profiles on-demand

  ## Safety
  - Uses INSERT ... ON CONFLICT DO NOTHING to avoid duplicates
  - Extracts user data from auth.users and raw_user_meta_data
  - Does not modify existing profiles
  - Safe to run multiple times
*/

-- ============================================================
-- STEP 1: Create missing user profiles for existing users
-- ============================================================

-- Insert user profiles for all auth.users who don't have a profile yet
INSERT INTO public.user_profiles (
  id,
  full_name,
  email,
  created_at,
  updated_at
)
SELECT
  au.id,
  COALESCE(
    au.raw_user_meta_data->>'full_name',
    au.email,
    'User'
  ) as full_name,
  au.email,
  au.created_at,
  NOW()
FROM auth.users au
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_profiles up WHERE up.id = au.id
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- STEP 2: Recreate handle_new_user() function with better error handling
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  user_full_name TEXT;
BEGIN
  -- Extract user name from metadata, fallback to email
  user_full_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    NEW.email,
    'User'
  );

  -- Insert user profile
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
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    updated_at = NOW();

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't prevent user creation
    RAISE WARNING 'Error creating user profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO postgres;

-- ============================================================
-- STEP 3: Recreate the trigger to ensure it's active
-- ============================================================

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- STEP 4: Create helper function to ensure profile exists
-- ============================================================

-- This function can be called from application code to ensure a profile exists
CREATE OR REPLACE FUNCTION public.ensure_user_profile(user_id UUID)
RETURNS VOID
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  user_data RECORD;
BEGIN
  -- Check if profile already exists
  IF EXISTS (SELECT 1 FROM public.user_profiles WHERE id = user_id) THEN
    RETURN;
  END IF;

  -- Get user data from auth.users
  SELECT
    id,
    email,
    raw_user_meta_data,
    created_at
  INTO user_data
  FROM auth.users
  WHERE id = user_id;

  -- If user doesn't exist in auth.users, exit
  IF NOT FOUND THEN
    RAISE WARNING 'User % not found in auth.users', user_id;
    RETURN;
  END IF;

  -- Create the profile
  INSERT INTO public.user_profiles (
    id,
    full_name,
    email,
    created_at,
    updated_at
  )
  VALUES (
    user_data.id,
    COALESCE(
      user_data.raw_user_meta_data->>'full_name',
      user_data.email,
      'User'
    ),
    user_data.email,
    user_data.created_at,
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;

END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.ensure_user_profile(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.ensure_user_profile(UUID) TO service_role;

-- ============================================================
-- STEP 5: Verify data integrity
-- ============================================================

DO $$
DECLARE
  users_without_profiles INTEGER;
  total_users INTEGER;
  total_profiles INTEGER;
BEGIN
  -- Count users without profiles
  SELECT COUNT(*) INTO users_without_profiles
  FROM auth.users au
  WHERE NOT EXISTS (
    SELECT 1 FROM public.user_profiles up WHERE up.id = au.id
  );

  SELECT COUNT(*) INTO total_users FROM auth.users;
  SELECT COUNT(*) INTO total_profiles FROM public.user_profiles;

  RAISE NOTICE '=== User Profile Migration Complete ===';
  RAISE NOTICE 'Total users in auth.users: %', total_users;
  RAISE NOTICE 'Total profiles in user_profiles: %', total_profiles;
  RAISE NOTICE 'Users without profiles: %', users_without_profiles;

  IF users_without_profiles > 0 THEN
    RAISE WARNING 'There are still % users without profiles!', users_without_profiles;
  ELSE
    RAISE NOTICE 'SUCCESS: All users have profiles!';
  END IF;
END $$;
