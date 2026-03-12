-- supabase_schema.sql
-- Create these tables in your Supabase SQL Editor

-- Drop tables if they exist so we can cleanly recreate them with the correct defaults
DROP TABLE IF EXISTS public.scans CASCADE;
DROP TABLE IF EXISTS public.members CASCADE;

-- Ensure UUID extension is available
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table for authorized scanners (the 5 members)
CREATE TABLE IF NOT EXISTS public.members (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    pin_code TEXT NOT NULL UNIQUE, -- simple auth via a PIN code
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table for scanned logs
CREATE TABLE IF NOT EXISTS public.scans (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    scanned_name TEXT NOT NULL,
    scanned_by UUID REFERENCES public.members(id),
    scanned_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scans ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to prevent errors on re-run
DROP POLICY IF EXISTS "Allow public read access to members" ON public.members;
DROP POLICY IF EXISTS "Allow public insert to scans" ON public.scans;
DROP POLICY IF EXISTS "Allow public read access to scans" ON public.scans;

-- Allow read access to everyone for members
CREATE POLICY "Allow public read access to members" ON public.members FOR SELECT USING (true);

-- Allow public insert into scans (simplified for this app demo if no strict Supabase Auth is used)
CREATE POLICY "Allow public insert to scans" ON public.scans FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public read access to scans" ON public.scans FOR SELECT USING (true);

-- Insert dummy data for 5 members
INSERT INTO public.members (name, pin_code) VALUES
('Member One', '1111'),
('Member Two', '2222'),
('Member Three', '3333'),
('Member Four', '4444'),
('Member Five', '5555')
ON CONFLICT DO NOTHING;
