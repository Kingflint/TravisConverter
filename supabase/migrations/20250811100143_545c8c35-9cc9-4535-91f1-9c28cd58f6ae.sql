-- Add user_id column to conversion_jobs table
ALTER TABLE public.conversion_jobs 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update existing conversion jobs to have a null user_id (they'll be orphaned but won't break the system)
-- In a real system, you might want to assign them to a specific user or delete them

-- Drop existing overly permissive policies
DROP POLICY IF EXISTS "Anyone can view conversion jobs" ON public.conversion_jobs;
DROP POLICY IF EXISTS "Anyone can create conversion jobs" ON public.conversion_jobs;
DROP POLICY IF EXISTS "Anyone can update conversion jobs" ON public.conversion_jobs;

-- Create user-specific RLS policies
CREATE POLICY "Users can view their own conversion jobs" 
ON public.conversion_jobs 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own conversion jobs" 
ON public.conversion_jobs 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own conversion jobs" 
ON public.conversion_jobs 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Allow users to delete their own conversion jobs for cleanup
CREATE POLICY "Users can delete their own conversion jobs" 
ON public.conversion_jobs 
FOR DELETE 
USING (auth.uid() = user_id);