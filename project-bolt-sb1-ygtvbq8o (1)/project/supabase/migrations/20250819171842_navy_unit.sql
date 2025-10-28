/*
  # Simple Comments System

  1. New Tables
    - `simple_comments`
      - `id` (uuid, primary key)
      - `event_id` (uuid, references events)
      - `user_name` (text, stores user's display name)
      - `user_id` (uuid, references auth.users)
      - `content` (text, comment content)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `simple_comments` table
    - Add policies for reading and writing comments
*/

-- Drop existing comments table if it exists
DROP TABLE IF EXISTS comments CASCADE;

-- Create simple comments table
CREATE TABLE IF NOT EXISTS simple_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_name text NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE simple_comments ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can read comments"
  ON simple_comments
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can create comments"
  ON simple_comments
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comments"
  ON simple_comments
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments"
  ON simple_comments
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS simple_comments_event_id_idx ON simple_comments(event_id);
CREATE INDEX IF NOT EXISTS simple_comments_user_id_idx ON simple_comments(user_id);
CREATE INDEX IF NOT EXISTS simple_comments_created_at_idx ON simple_comments(created_at DESC);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_simple_comments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_simple_comments_updated_at
  BEFORE UPDATE ON simple_comments
  FOR EACH ROW
  EXECUTE FUNCTION update_simple_comments_updated_at();