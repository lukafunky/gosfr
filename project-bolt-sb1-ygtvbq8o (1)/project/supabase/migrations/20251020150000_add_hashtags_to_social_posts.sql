/*
  # Add hashtags support to social posts

  1. Changes
    - Add `hashtags` column to `social_posts` table to store hashtags as a text array
    - Create index on hashtags column for efficient searching
    - Update existing posts to extract hashtags from caption

  2. Details
    - The hashtags column stores an array of hashtag strings (without the # symbol)
    - This allows hashtags to be displayed separately from the caption
    - Hashtags can be searched and filtered efficiently

  3. Notes
    - Existing data is preserved
    - The caption field remains unchanged
    - Hashtags are stored in lowercase for consistent searching
*/

-- Add hashtags column to social_posts table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'social_posts' AND column_name = 'hashtags'
  ) THEN
    ALTER TABLE social_posts ADD COLUMN hashtags text[] DEFAULT '{}';
  END IF;
END $$;

-- Create index on hashtags for efficient searching
CREATE INDEX IF NOT EXISTS idx_social_posts_hashtags ON social_posts USING GIN (hashtags);

-- Update existing posts to extract hashtags from caption
UPDATE social_posts
SET hashtags = (
  SELECT array_agg(DISTINCT lower(substring(match FROM 2)))
  FROM regexp_matches(caption, '#[\w\u0080-\uFFFF]+', 'g') AS match
)
WHERE hashtags = '{}' AND caption ~ '#[\w\u0080-\uFFFF]+';
