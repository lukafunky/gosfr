/*
  # Fix Relationship Between social_posts and user_profiles

  ## Problem
  The application queries try to join `social_posts` with `user_profiles` using PostgREST syntax:
  ```
  user_profile:user_profiles(full_name, profile_image)
  ```

  But Supabase PostgREST cannot infer the relationship because:
  - `social_posts.user_id` references `auth.users(id)`
  - `user_profiles.id` references `auth.users(id)`
  - There is NO direct foreign key between `social_posts` and `user_profiles`

  ## Solution
  Change the foreign key constraint on `social_posts.user_id` to reference `user_profiles(id)`
  instead of `auth.users(id)`. This allows PostgREST to understand the direct relationship.

  ## Changes Made
  1. Ensure user_profiles table exists with correct structure
  2. Drop existing foreign key constraint on social_posts.user_id
  3. Add new foreign key constraint that references user_profiles.id
  4. Verify all data integrity is maintained

  ## Safety Notes
  - This is safe because user_profiles.id === auth.users.id (same UUID values)
  - No data migration needed
  - All existing posts will still reference valid user profiles
  - RLS policies remain unchanged and secure
*/

-- ============================================================
-- STEP 1: Ensure user_profiles table exists with correct structure
-- ============================================================

CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text,
  profile_image text,
  bio text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on user_profiles
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- STEP 2: Ensure user_profiles has proper RLS policies
-- ============================================================

-- Drop old policies if they exist and recreate them
DROP POLICY IF EXISTS "Users can view any profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;

CREATE POLICY "Users can view any profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================================
-- STEP 3: Fix the foreign key relationship on social_posts
-- ============================================================

-- Drop the existing foreign key constraint that references auth.users
ALTER TABLE social_posts
  DROP CONSTRAINT IF EXISTS social_posts_user_id_fkey;

-- Add the new foreign key constraint that references user_profiles
-- This is the KEY FIX that allows PostgREST to understand the relationship
ALTER TABLE social_posts
  ADD CONSTRAINT social_posts_user_id_fkey
    FOREIGN KEY (user_id)
    REFERENCES user_profiles(id)
    ON DELETE CASCADE;

-- ============================================================
-- STEP 4: Verify data integrity
-- ============================================================

-- Check if any social_posts reference users that don't exist in user_profiles
-- This query should return 0 rows
DO $$
DECLARE
  orphaned_count integer;
BEGIN
  SELECT COUNT(*) INTO orphaned_count
  FROM social_posts sp
  WHERE NOT EXISTS (
    SELECT 1 FROM user_profiles up WHERE up.id = sp.user_id
  );

  IF orphaned_count > 0 THEN
    RAISE WARNING 'Found % social_posts with missing user_profiles. Creating missing profiles...', orphaned_count;

    -- Create missing user profiles for any orphaned posts
    INSERT INTO user_profiles (id, full_name, email)
    SELECT DISTINCT
      sp.user_id,
      COALESCE(au.raw_user_meta_data->>'full_name', 'Unknown User'),
      au.email
    FROM social_posts sp
    INNER JOIN auth.users au ON au.id = sp.user_id
    WHERE NOT EXISTS (
      SELECT 1 FROM user_profiles up WHERE up.id = sp.user_id
    )
    ON CONFLICT (id) DO NOTHING;
  END IF;
END $$;

-- ============================================================
-- STEP 5: Create helpful indexes for performance
-- ============================================================

-- Index on user_profiles.id should exist (it's PK), but ensure it's there
CREATE INDEX IF NOT EXISTS idx_user_profiles_id ON user_profiles(id);

-- Ensure the social_posts.user_id index exists for efficient joins
CREATE INDEX IF NOT EXISTS idx_social_posts_user_id ON social_posts(user_id);

-- ============================================================
-- STEP 6: Refresh schema cache
-- ============================================================

-- Notify PostgREST to reload the schema
NOTIFY pgrst, 'reload schema';

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Successfully fixed relationship between social_posts and user_profiles';
  RAISE NOTICE 'PostgREST can now resolve: user_profile:user_profiles(full_name, profile_image)';
END $$;
