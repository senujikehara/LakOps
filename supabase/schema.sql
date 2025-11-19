-- Create the issues table
CREATE TABLE IF NOT EXISTS public.issues (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    reporter_name VARCHAR(255) NOT NULL,
    issue_description TEXT NOT NULL,
    location VARCHAR(255) NOT NULL,
    priority VARCHAR(10) NOT NULL CHECK (priority IN ('high', 'medium', 'low')),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'resolved')),
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- Create an index on status for faster filtering
CREATE INDEX IF NOT EXISTS idx_issues_status ON public.issues(status);

-- Create an index on priority for faster filtering
CREATE INDEX IF NOT EXISTS idx_issues_priority ON public.issues(priority);

-- Create an index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_issues_created_at ON public.issues(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.issues ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows all operations (adjust based on your auth requirements)
-- For production, you should implement proper authentication
CREATE POLICY "Enable read access for all users" ON public.issues
    FOR SELECT USING (true);

CREATE POLICY "Enable insert access for all users" ON public.issues
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update access for all users" ON public.issues
    FOR UPDATE USING (true);

CREATE POLICY "Enable delete access for all users" ON public.issues
    FOR DELETE USING (true);

-- Create storage bucket for issue images
INSERT INTO storage.buckets (id, name, public)
VALUES ('issue-images', 'issue-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policy for public access
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'issue-images');

CREATE POLICY "Allow authenticated uploads"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'issue-images');
