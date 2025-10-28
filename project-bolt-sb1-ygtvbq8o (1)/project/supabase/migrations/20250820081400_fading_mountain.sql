/*
  # Enostaven sistem udeležbe na dogodkih

  1. Nova tabela
    - `event_attendees` tabela za sledenje udeležbi
    - Enostavna struktura podobna simple_comments
    - Minimalne RLS politike

  2. Varnost
    - Osnovne RLS politike
    - Enostavno upravljanje
*/

-- Create event_attendees table
CREATE TABLE IF NOT EXISTS event_attendees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(event_id, user_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS event_attendees_event_id_idx ON event_attendees(event_id);
CREATE INDEX IF NOT EXISTS event_attendees_user_id_idx ON event_attendees(user_id);
CREATE INDEX IF NOT EXISTS event_attendees_created_at_idx ON event_attendees(created_at DESC);

-- Enable RLS
ALTER TABLE event_attendees ENABLE ROW LEVEL SECURITY;

-- Simple RLS policies (similar to simple_comments)
CREATE POLICY "Anyone can read attendees"
  ON event_attendees
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can add attendance"
  ON event_attendees
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove own attendance"
  ON event_attendees
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Simple policy for event likes (no complex restrictions)
DROP POLICY IF EXISTS "Users can update own events" ON events;
DROP POLICY IF EXISTS "Anyone can update event likes" ON events;

CREATE POLICY "Users can update own events"
  ON events
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Authenticated users can update likes"
  ON events
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);