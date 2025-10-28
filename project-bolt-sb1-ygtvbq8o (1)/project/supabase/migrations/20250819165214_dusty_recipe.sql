/*
  # Create Events Table

  1. New Tables
    - `events`
      - `id` (uuid, primary key)
      - `name` (text, event name)
      - `oznaka` (text, category like Festival, Concert, etc.)
      - `opis` (text, event description)
      - `datum` (date, event date)
      - `kraj` (text, location/venue)
      - `regija` (text, region)
      - `cas` (time, event time)
      - `st_likov` (integer, number of likes, default 0)
      - `cena` (text, ticket price info)
      - `slika_url` (text, optional image URL)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `events` table
    - Add policy for public read access
    - Add policy for authenticated users to create events
    - Add policy for event creators to update their events

  3. Indexes
    - Index on regija for filtering by region
    - Index on datum for date filtering
    - Index on oznaka for category filtering
*/

CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  oznaka text NOT NULL,
  opis text NOT NULL,
  datum date NOT NULL,
  kraj text NOT NULL,
  regija text NOT NULL,
  cas time DEFAULT '20:00',
  st_likov integer DEFAULT 0,
  cena text NOT NULL,
  slika_url text,
  created_by uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Public can read all events
CREATE POLICY "Anyone can read events"
  ON events
  FOR SELECT
  TO public
  USING (true);

-- Authenticated users can create events
CREATE POLICY "Authenticated users can create events"
  ON events
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

-- Users can update their own events
CREATE POLICY "Users can update own events"
  ON events
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

-- Users can delete their own events
CREATE POLICY "Users can delete own events"
  ON events
  FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS events_regija_idx ON events(regija);
CREATE INDEX IF NOT EXISTS events_datum_idx ON events(datum);
CREATE INDEX IF NOT EXISTS events_oznaka_idx ON events(oznaka);
CREATE INDEX IF NOT EXISTS events_created_at_idx ON events(created_at DESC);

-- Create updated_at trigger
CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();