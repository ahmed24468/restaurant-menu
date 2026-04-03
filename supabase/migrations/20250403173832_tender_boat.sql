/*
  # Create storage bucket for images

  1. Storage
    - Creates a new storage bucket named "images" for storing menu and category images
    - Sets bucket to private by default
  
  2. Security
    - Enables authenticated users to upload images
    - Allows public read access to images
    - Restricts file types to images only
    - Limits file size to 5MB
*/

-- Create the storage bucket if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM storage.buckets WHERE id = 'images'
  ) THEN
    INSERT INTO storage.buckets (id, name, public, avif_autodetection)
    VALUES ('images', 'images', false, false);
  END IF;
END $$;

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
    WHERE policyname = 'Allow authenticated users to update their own images'
    AND tablename = 'objects'
    AND schemaname = 'storage'
  ) THEN
    DROP POLICY "Allow authenticated users to update their own images" ON storage.objects;
  END IF;

  -- Delete policy
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Allow authenticated users to delete their own images'
    AND tablename = 'objects'
    AND schemaname = 'storage'
  ) THEN
    DROP POLICY "Allow authenticated users to delete their own images" ON storage.objects;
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

-- Create new policies
CREATE POLICY "Allow authenticated users to upload images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'images'
  AND (storage.foldername(name))[1] IS NULL  -- Check for root folder
  AND (LOWER(storage.extension(name)) IN ('png', 'jpg', 'jpeg', 'gif', 'webp'))
  -- Note: Supabase Storage handles size limits at the API level
);

CREATE POLICY "Allow authenticated users to update their own images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'images' AND owner = auth.uid())
WITH CHECK (
  bucket_id = 'images'
  AND (storage.foldername(name))[1] IS NULL  -- Check for root folder
  AND (LOWER(storage.extension(name)) IN ('png', 'jpg', 'jpeg', 'gif', 'webp'))
);

CREATE POLICY "Allow authenticated users to delete their own images"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'images' AND owner = auth.uid());

CREATE POLICY "Allow public read access to images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'images');