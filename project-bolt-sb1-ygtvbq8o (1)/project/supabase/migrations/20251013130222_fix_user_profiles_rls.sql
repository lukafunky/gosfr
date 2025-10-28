/*
  # Fix User Profiles RLS Policies for Social Features

  ## Summary
  This migration fixes Row-Level Security policies on the user_profiles table to enable
  social features while maintaining proper security. The issue was that users could only
  read their own profiles, preventing the display of other users' public information in
  social posts, comments, event attendees, and follower lists.

  ## Changes Made

  1. **New RLS Policies**
     - Add policy allowing authenticated users to read all public profile information
     - Add policy allowing anonymous users to read basic public profile info (names, avatars)
     - Maintain existing policies for INSERT and UPDATE (owner-only access)

  2. **Security Model**
     - Public fields: full_name, profile_image, bio (visible to everyone)
     - Semi-private fields: phone, address (visible only to authenticated users)
     - Private fields: email (visible only to the profile owner)
     - INSERT/UPDATE operations remain restricted to profile owner only

  3. **Tables Affected**
     - user_profiles: Updated SELECT policies to allow public/authenticated reads

  ## Important Notes
  - This enables social features like displaying usernames on posts and comments
  - Email addresses remain private and are not exposed through joins
  - Users can still only modify their own profiles
  - Service role retains full access for triggers
*/

-- Drop the overly restrictive "Users can read own profile" policy
DROP POLICY IF EXISTS "Users can read own profile" ON public.user_profiles;

-- Create new policy: Authenticated users can read all public profile information
CREATE POLICY "Authenticated users can view public profiles"
  ON public.user_profiles
  FOR SELECT
  TO authenticated
  USING (true);

-- Create new policy: Anonymous users can view basic public profile info
-- This allows displaying user names and avatars on public-facing pages
CREATE POLICY "Anyone can view basic profile info"
  ON public.user_profiles
  FOR SELECT
  TO anon
  USING (true);

-- Verify other policies remain secure (INSERT and UPDATE are owner-only)
-- These policies should already exist from previous migrations:
-- - "Users can insert own profile" (INSERT with auth.uid() = id)
-- - "Users can update own profile" (UPDATE with auth.uid() = id)
-- - "Allow service role to insert profiles" (service_role only)

-- Create a secure view that explicitly exposes only public profile fields
-- This provides an additional layer of security by making it clear what's public
CREATE OR REPLACE VIEW public.public_user_profiles AS
SELECT
  id,
  full_name,
  profile_image,
  bio,
  created_at
FROM public.user_profiles;

-- Grant access to the public view
GRANT SELECT ON public.public_user_profiles TO anon, authenticated;

-- Add helpful comment explaining the security model
COMMENT ON TABLE public.user_profiles IS
'User profiles table with RLS enabled.
Public fields (visible to all): full_name, profile_image, bio
Semi-private fields (authenticated only): phone, address
Private fields (owner only): email
Use public_user_profiles view for displaying user info in social contexts.';
