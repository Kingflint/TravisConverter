-- Create conversion_jobs table to track file conversions
CREATE TABLE public.conversion_jobs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  file_name TEXT NOT NULL,
  original_format TEXT NOT NULL,
  target_format TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'converting', 'completed', 'error')),
  original_file_path TEXT NOT NULL,
  converted_file_path TEXT,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.conversion_jobs ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (no auth required)
CREATE POLICY "Anyone can view conversion jobs" 
ON public.conversion_jobs 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can create conversion jobs" 
ON public.conversion_jobs 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can update conversion jobs" 
ON public.conversion_jobs 
FOR UPDATE 
USING (true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_conversion_jobs_updated_at
BEFORE UPDATE ON public.conversion_jobs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage buckets for file uploads and conversions
INSERT INTO storage.buckets (id, name, public) 
VALUES 
  ('original-files', 'original-files', true),
  ('converted-files', 'converted-files', true);

-- Create storage policies for original files
CREATE POLICY "Anyone can view original files" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'original-files');

CREATE POLICY "Anyone can upload original files" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'original-files');

-- Create storage policies for converted files
CREATE POLICY "Anyone can view converted files" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'converted-files');

CREATE POLICY "Anyone can upload converted files" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'converted-files');