/*
  # Restaurant Menu Schema

  1. New Tables
    - categories
      - id (uuid, primary key)
      - name (text)
      - name_he (text)
      - name_ar (text)
      - image_url (text)
      - created_at (timestamp)
    
    - menu_items
      - id (uuid, primary key)
      - category_id (uuid, foreign key)
      - name (text)
      - name_he (text)
      - name_ar (text)
      - description (text)
      - description_he (text)
      - description_ar (text)
      - price (numeric)
      - image_url (text)
      - created_at (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for public read access
    - Add policies for authenticated admin write access
*/

-- Create categories table
CREATE TABLE categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  name_he text NOT NULL,
  name_ar text NOT NULL,
  image_url text,
  created_at timestamptz DEFAULT now()
);

-- Create menu_items table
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

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

-- Create policies for categories
CREATE POLICY "Allow public read access on categories"
  ON categories
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow authenticated users to manage categories"
  ON categories
  USING (auth.role() = 'authenticated');

-- Create policies for menu_items
CREATE POLICY "Allow public read access on menu_items"
  ON menu_items
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow authenticated users to manage menu_items"
  ON menu_items
  USING (auth.role() = 'authenticated');