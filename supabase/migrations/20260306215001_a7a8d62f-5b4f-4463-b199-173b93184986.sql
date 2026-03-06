
CREATE TABLE public.listing_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  url text NOT NULL,
  video_type varchar NOT NULL DEFAULT 'upload',
  thumbnail_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.listing_videos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Vídeos são públicos" ON public.listing_videos
FOR SELECT USING (true);

CREATE POLICY "Usuários podem adicionar vídeos" ON public.listing_videos
FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.listings WHERE listings.id = listing_videos.listing_id AND listings.user_id = auth.uid())
);

CREATE POLICY "Usuários podem deletar seus vídeos" ON public.listing_videos
FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.listings WHERE listings.id = listing_videos.listing_id AND listings.user_id = auth.uid())
);
