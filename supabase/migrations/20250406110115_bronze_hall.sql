/*
  # Add phone number to settings

  1. Changes
    - Add phone_number field to settings table
*/

ALTER TABLE settings
ADD COLUMN IF NOT EXISTS phone_number text;