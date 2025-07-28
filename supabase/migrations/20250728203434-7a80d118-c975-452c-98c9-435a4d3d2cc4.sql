-- Update storage policies to allow anonymous uploads for public file conversion
DROP POLICY IF EXISTS "Allow authenticated users to upload files" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to view their own uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to delete their own uploads" ON storage.objects;

-- Create public policies for temp uploads
CREATE POLICY "Allow public file uploads to temp-uploads"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'temp-uploads');

CREATE POLICY "Allow public access to temp uploads"
ON storage.objects
FOR SELECT
USING (bucket_id = 'temp-uploads');

CREATE POLICY "Allow public deletion of temp uploads"
ON storage.objects
FOR DELETE
USING (bucket_id = 'temp-uploads');