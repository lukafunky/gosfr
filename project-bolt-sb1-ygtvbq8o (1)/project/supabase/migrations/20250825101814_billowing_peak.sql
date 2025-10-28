/*
  # Create drivers table for driver registration

  1. New Tables
    - `drivers`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users)
      - `full_name` (text, required)
      - `email` (text, required)
      - `phone` (text, required)
      - `license_number` (text, required)
      - `vehicle_make` (text, required)
      - `vehicle_year` (integer, required)
      - `license_plate` (text, required)
      - `insurance_company` (text, required)
      - `experience` (text, optional)
      - `availability` (text, optional)
      - `status` (text, default 'pending')
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `drivers` table
    - Add policy for authenticated users to read their own driver data
    - Add policy for authenticated users to insert their own driver registration
    - Add policy for authenticated users to update their own driver data

  3. Indexes
    - Add index on user_id for faster lookups
    - Add index on email for uniqueness check
    - Add index on license_number for uniqueness check
*/

-- Create drivers table
CREATE TABLE IF NOT EXISTS drivers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  license_number text NOT NULL,
  vehicle_make text NOT NULL,
  vehicle_year integer NOT NULL,
  license_plate text NOT NULL,
  insurance_company text NOT NULL,
  experience text,
  availability text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can read own driver data"
  ON drivers
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own driver registration"
  ON drivers
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own driver data"
  ON drivers
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS drivers_user_id_idx ON drivers(user_id);
CREATE INDEX IF NOT EXISTS drivers_email_idx ON drivers(email);
CREATE INDEX IF NOT EXISTS drivers_license_number_idx ON drivers(license_number);
CREATE INDEX IF NOT EXISTS drivers_status_idx ON drivers(status);

-- Create unique constraints
ALTER TABLE drivers ADD CONSTRAINT drivers_user_id_unique UNIQUE (user_id);
ALTER TABLE drivers ADD CONSTRAINT drivers_email_unique UNIQUE (email);
ALTER TABLE drivers ADD CONSTRAINT drivers_license_number_unique UNIQUE (license_number);
ALTER TABLE drivers ADD CONSTRAINT drivers_license_plate_unique UNIQUE (license_plate);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_drivers_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_drivers_updated_at
  BEFORE UPDATE ON drivers
  FOR EACH ROW
  EXECUTE FUNCTION update_drivers_updated_at();