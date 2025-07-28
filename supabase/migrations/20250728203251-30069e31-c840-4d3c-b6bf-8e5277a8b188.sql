-- Create storage bucket for temporary file uploads
INSERT INTO storage.buckets (id, name, public) VALUES ('temp-uploads', 'temp-uploads', false);

-- Create storage policies for temp-uploads bucket
CREATE POLICY "Allow authenticated users to upload files"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'temp-uploads' AND auth.role() = 'authenticated');

CREATE POLICY "Allow users to view their own uploads"
ON storage.objects
FOR SELECT
USING (bucket_id = 'temp-uploads' AND auth.role() = 'authenticated');

CREATE POLICY "Allow users to delete their own uploads"
ON storage.objects
FOR DELETE
USING (bucket_id = 'temp-uploads' AND auth.role() = 'authenticated');