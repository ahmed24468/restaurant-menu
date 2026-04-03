/*
  # Update database schema for restaurant menu

  1. Tables
    - Ensures tables exist:
      - categories (if not already present)
      - menu_items (if not already present)
    
  2. Security
    - Enables RLS on both tables
    - Sets up policies for:
      - Public read access
      - Authenticated user management
*/

-- Wrap table creation in DO block to handle existing tables
DO $$ 
BEGIN
  -- Create categories table if it doesn't exist
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'categories') THEN
    CREATE TABLE categories (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      name_he text NOT NULL,
      name_ar text NOT NULL,
      image_url text,
      created_at timestamptz DEFAULT now()
    );
  END IF;

  -- Create menu_items table if it doesn't exist
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'menu_items') THEN
    CREATE TABLE menu_items (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      category_id uuid REFERENCES categories(id) ON DELETE CASCADE,
      name text NOT NULL,
      name_he text NOT NULL,
      name_ar text NOT NULL,
      description text,
      description_he text,
      description_ar text,
      price numeric NOT NULL,
      image_url text,
      created_at timestamptz DEFAULT now()
    );
  END IF;
END $$;

-- Enable RLS (safe to run multiple times)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist and recreate them
DO $$ 
BEGIN
  -- Categories policies
  DROP POLICY IF EXISTS "Allow public read access on categories" ON categories;
  DROP POLICY IF EXISTS "Allow authenticated users to manage categories" ON categories;
  
  -- Menu items policies
  DROP POLICY IF EXISTS "Allow public read access on menu_items" ON menu_items;
  DROP POLICY IF EXISTS "Allow authenticated users to manage menu_items" ON menu_items;
END $$;

-- Create policies for categories
CREATE POLICY "Allow public read access on categories"
  ON categories
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow authenticated users to manage categories"
  ON categories
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create policies for menu_items
CREATE POLICY "Allow public read access on menu_items"
  ON menu_items
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow authenticated users to manage menu_items"
  ON menu_items
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);