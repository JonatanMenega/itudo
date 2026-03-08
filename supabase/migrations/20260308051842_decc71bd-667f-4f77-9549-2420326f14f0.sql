
-- Create vehicles table for I-TUDO AUTO
CREATE TABLE public.vehicles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  brand VARCHAR NOT NULL,
  model VARCHAR NOT NULL,
  year INTEGER NOT NULL,
  version VARCHAR,
  mileage INTEGER,
  color VARCHAR,
  fuel_type VARCHAR,
  transmission VARCHAR,
  body_type VARCHAR,
  optional_features TEXT[] DEFAULT '{}',
  price NUMERIC,
  description TEXT,
  city VARCHAR,
  region VARCHAR,
  status VARCHAR DEFAULT 'active',
  views_count INTEGER DEFAULT 0,
  shares_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + '30 days'::interval)
);

-- Enable RLS
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Veículos ativos são públicos" ON public.vehicles
  FOR SELECT USING (status = 'active' OR auth.uid() = user_id);

CREATE POLICY "Usuários podem criar veículos" ON public.vehicles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem editar seus veículos" ON public.vehicles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar seus veículos" ON public.vehicles
  FOR DELETE USING (auth.uid() = user_id);

-- Create vehicle_images table
CREATE TABLE public.vehicle_images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vehicle_id UUID NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.vehicle_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Imagens de veículos são públicas" ON public.vehicle_images
  FOR SELECT USING (true);

CREATE POLICY "Usuários podem adicionar imagens de veículos" ON public.vehicle_images
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM public.vehicles WHERE vehicles.id = vehicle_images.vehicle_id AND vehicles.user_id = auth.uid()
  ));

CREATE POLICY "Usuários podem deletar imagens de veículos" ON public.vehicle_images
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM public.vehicles WHERE vehicles.id = vehicle_images.vehicle_id AND vehicles.user_id = auth.uid()
  ));

-- Create storage bucket for vehicle images
INSERT INTO storage.buckets (id, name, public) VALUES ('vehicles', 'vehicles', true);

-- Storage policies
CREATE POLICY "Imagens de veículos públicas" ON storage.objects
  FOR SELECT USING (bucket_id = 'vehicles');

CREATE POLICY "Upload de imagens de veículos" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'vehicles' AND auth.uid() IS NOT NULL);

CREATE POLICY "Deletar imagens de veículos" ON storage.objects
  FOR DELETE USING (bucket_id = 'vehicles' AND auth.uid() IS NOT NULL);
