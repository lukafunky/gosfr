-- Create the event-images bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'event-images',
  'event-images',
  true, -- Set to true if images should be publicly accessible, false otherwise
  5242880, -- 5MB limit (adjust as needed)
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
);

-- Allow public read access to event images (if public is true)
CREATE POLICY "Public read access for event images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'event-images');

-- Allow authenticated users to upload event images
CREATE POLICY "Authenticated users can upload event images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'event-images'
  AND (storage.foldername(name)) = auth.uid()::text -- Optional: restrict uploads to user's folder
);

-- Allow authenticated users to update their own event images (if needed)
CREATE POLICY "Authenticated users can update their own event images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'event-images'
  AND (storage.foldername(name)) = auth.uid()::text
);

-- Allow authenticated users to delete their own event images (if needed)
CREATE POLICY "Authenticated users can delete their own event images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'event-images'
  AND (storage.foldername(name)) = auth.uid()::text
);