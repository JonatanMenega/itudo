
-- Table to store auto-generated Facebook posts
CREATE TABLE public.facebook_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type varchar NOT NULL, -- 'listing', 'vehicle', 'job', 'candidate'
  source_id uuid NOT NULL,
  title varchar NOT NULL,
  content text NOT NULL,
  hashtags text,
  status varchar NOT NULL DEFAULT 'pending', -- 'pending', 'posted', 'dismissed'
  created_at timestamptz NOT NULL DEFAULT now(),
  posted_at timestamptz
);

-- RLS: only admins can manage posts
ALTER TABLE public.facebook_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage facebook posts"
  ON public.facebook_posts FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Allow edge functions (service role) to insert
CREATE POLICY "Service role can insert facebook posts"
  ON public.facebook_posts FOR INSERT
  WITH CHECK (true);

-- Enable realtime for admin dashboard
ALTER PUBLICATION supabase_realtime ADD TABLE public.facebook_posts;
