ALTER TABLE public.vehicles 
ADD COLUMN cautelar_url text DEFAULT NULL,
ADD COLUMN cautelar_verified boolean DEFAULT false;