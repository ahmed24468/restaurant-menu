/*
  # Restaurant Hours Management Schema

  1. New Tables
    - operating_hours
      - id (uuid, primary key)
      - day_of_week (integer, 0-6 where 0 is Sunday)
      - opens_at (time)
      - closes_at (time)
      - is_closed (boolean)
      - created_at (timestamp)
      - updated_at (timestamp)

  2. Security
    - Enable RLS
    - Add policies for public read access
    - Add policies for authenticated admin write access
*/

CREATE TABLE operating_hours (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week integer NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  opens_at time,
  closes_at time,
  is_closed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT valid_hours CHECK (
    (is_closed = true AND opens_at IS NULL AND closes_at IS NULL) OR
    (is_closed = false AND opens_at IS NOT NULL AND closes_at IS NOT NULL)
  ),
  CONSTRAINT unique_day UNIQUE (day_of_week)
);

-- Enable RLS
ALTER TABLE operating_hours ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow public read access on operating_hours"
  ON operating_hours
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow authenticated users to manage operating_hours"
  ON operating_hours
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Insert default operating hours
INSERT INTO operating_hours (day_of_week, opens_at, closes_at)
VALUES 
  (0, '11:00', '22:00'),  -- Sunday
  (1, '11:00', '22:00'),  -- Monday
  (2, '11:00', '22:00'),  -- Tuesday
  (3, '11:00', '22:00'),  -- Wednesday
  (4, '11:00', '23:00'),  -- Thursday
  (5, '11:00', '23:00'),  -- Friday
  (6, '11:00', '23:00')   -- Saturday
ON CONFLICT (day_of_week) DO NOTHING;