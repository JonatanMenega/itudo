-- Tabela de usuários/perfis do marketplace
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  whatsapp VARCHAR(20) NOT NULL,
  name VARCHAR(255) NOT NULL,
  city VARCHAR(255),
  region VARCHAR(255),
  is_admin BOOLEAN DEFAULT FALSE,
  is_blocked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de categorias
CREATE TABLE public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('produto', 'servico')),
  icon VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de anúncios/listings
CREATE TABLE public.listings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES public.categories(id),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('produto', 'servico')),
  price DECIMAL(12,2),
  city VARCHAR(255),
  region VARCHAR(255),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('pending', 'active', 'paused', 'removed')),
  views_count INTEGER DEFAULT 0,
  shares_count INTEGER DEFAULT 0,
  content_hash VARCHAR(64),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + interval '30 days')
);

-- Tabela de imagens dos anúncios
CREATE TABLE public.listing_images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  image_hash VARCHAR(64),
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de histórico de compartilhamentos
CREATE TABLE public.listing_shares (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  platform VARCHAR(50) NOT NULL,
  shared_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Inserir categorias iniciais
INSERT INTO public.categories (name, slug, type, icon) VALUES
  ('Frete', 'frete', 'servico', 'Truck'),
  ('Compra', 'compra', 'produto', 'ShoppingCart'),
  ('Venda', 'venda', 'produto', 'Tag'),
  ('Equipamento', 'equipamento', 'produto', 'Wrench'),
  ('Serviço Técnico', 'servico-tecnico', 'servico', 'Settings'),
  ('Outros Produtos', 'outros-produtos', 'produto', 'Package'),
  ('Outros Serviços', 'outros-servicos', 'servico', 'Briefcase');

-- Habilitar RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_shares ENABLE ROW LEVEL SECURITY;

-- Políticas para profiles
CREATE POLICY "Profiles são visíveis para todos" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Usuários podem criar seu perfil" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuários podem editar seu perfil" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- Políticas para categories (leitura pública)
CREATE POLICY "Categorias são públicas" ON public.categories FOR SELECT USING (true);

-- Políticas para listings
CREATE POLICY "Anúncios ativos são públicos" ON public.listings FOR SELECT USING (status = 'active' OR auth.uid() = user_id);
CREATE POLICY "Usuários podem criar anúncios" ON public.listings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuários podem editar seus anúncios" ON public.listings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Usuários podem deletar seus anúncios" ON public.listings FOR DELETE USING (auth.uid() = user_id);

-- Políticas para listing_images
CREATE POLICY "Imagens são públicas" ON public.listing_images FOR SELECT USING (true);
CREATE POLICY "Usuários podem adicionar imagens" ON public.listing_images FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND user_id = auth.uid())
);
CREATE POLICY "Usuários podem deletar suas imagens" ON public.listing_images FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND user_id = auth.uid())
);

-- Políticas para listing_shares (público para inserção, para rastrear compartilhamentos)
CREATE POLICY "Compartilhamentos são públicos para leitura" ON public.listing_shares FOR SELECT USING (true);
CREATE POLICY "Qualquer um pode registrar compartilhamento" ON public.listing_shares FOR INSERT WITH CHECK (true);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_listings_updated_at BEFORE UPDATE ON public.listings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Criar bucket para imagens
INSERT INTO storage.buckets (id, name, public) VALUES ('listings', 'listings', true);

-- Políticas de storage
CREATE POLICY "Imagens de anúncios são públicas" ON storage.objects FOR SELECT USING (bucket_id = 'listings');
CREATE POLICY "Usuários autenticados podem fazer upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'listings' AND auth.role() = 'authenticated');
CREATE POLICY "Usuários podem deletar suas imagens" ON storage.objects FOR DELETE USING (bucket_id = 'listings' AND auth.uid()::text = (storage.foldername(name))[1]);