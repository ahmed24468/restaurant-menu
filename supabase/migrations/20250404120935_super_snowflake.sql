/*
  # Add currency settings

  1. Changes
    - Add currency fields to settings table:
      - currency_code (text): The currency code (e.g., USD, EUR)
      - currency_symbol (text): The currency symbol (e.g., $, €)

  2. Security
    - Maintains existing RLS policies
*/

ALTER TABLE settings
ADD COLUMN IF NOT EXISTS currency_code text DEFAULT 'USD',
ADD COLUMN IF NOT EXISTS currency_symbol text DEFAULT '$';