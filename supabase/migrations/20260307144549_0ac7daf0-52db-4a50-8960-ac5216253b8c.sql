-- Add columns for candidate files
ALTER TABLE public.job_candidates ADD COLUMN IF NOT EXISTS photo_url text;
ALTER TABLE public.job_candidates ADD COLUMN IF NOT EXISTS resume_url text;
ALTER TABLE public.job_candidates ADD COLUMN IF NOT EXISTS certificates text[] DEFAULT '{}';

-- Create storage bucket for candidates
INSERT INTO storage.buckets (id, name, public) VALUES ('candidates', 'candidates', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for candidates bucket
CREATE POLICY "Public read candidates" ON storage.objects FOR SELECT USING (bucket_id = 'candidates');
CREATE POLICY "Auth users upload candidates" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'candidates' AND auth.uid() IS NOT NULL);
CREATE POLICY "Users delete own candidate files" ON storage.objects FOR DELETE USING (bucket_id = 'candidates' AND auth.uid() IS NOT NULL);