/*
  # Create storage bucket for images

  1. Storage
    - Creates a new storage bucket named "images" for storing menu and category images
    - Sets bucket to public for easy access
    - Configures proper security policies
  
  2. Security
    - Enables authenticated users to upload and manage images
    - Allows public read access to images
    - Restricts file types to images only
*/

-- Create the storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('images', 'images', true)
ON CONFLICT (id) DO UPDATE
SET public = true;

-- Drop existing policies if they exist
DO $$ 
BEGIN
    -- Upload policy
    IF EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE policyname = 'Allow authenticated users to upload images'
        AND tablename = 'objects'
        AND schemaname = 'storage'
    ) THEN
        DROP POLICY "Allow authenticated users to upload images" ON storage.objects;
    END IF;

    -- Update policy
    IF EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE policyname = 'Allow authenticated users to update images'
        AND tablename = 'objects'
        AND schemaname = 'storage'
    ) THEN
        DROP POLICY "Allow authenticated users to update images" ON storage.objects;
    END IF;

    -- Delete policy
    IF EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE policyname = 'Allow authenticated users to delete images'
        AND tablename = 'objects'
        AND schemaname = 'storage'
    ) THEN
        DROP POLICY "Allow authenticated users to delete images" ON storage.objects;
    END IF;

    -- Read policy
    IF EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE policyname = 'Allow public read access to images'
        AND tablename = 'objects'
        AND schemaname = 'storage'
    ) THEN
        DROP POLICY "Allow public read access to images" ON storage.objects;
    END IF;
END $$;

-- Create policies for the images bucket
CREATE POLICY "Allow authenticated users to upload images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'images'
    AND (LOWER(SUBSTRING(name FROM '\.([^\.]*$)')) IN ('png', 'jpg', 'jpeg', 'gif', 'webp'))
);

CREATE POLICY "Allow authenticated users to update images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'images')
WITH CHECK (
    bucket_id = 'images'
    AND (LOWER(SUBSTRING(name FROM '\.([^\.]*$)')) IN ('png', 'jpg', 'jpeg', 'gif', 'webp'))
);

CREATE POLICY "Allow authenticated users to delete images"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'images');

CREATE POLICY "Allow public read access to images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'images');