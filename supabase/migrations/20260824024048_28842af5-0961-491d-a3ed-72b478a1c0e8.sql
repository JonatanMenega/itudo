-- ============ FASE A: SEGURANÇA ============

-- 1) profiles: remover leitura pública e esconder whatsapp de terceiros
DROP POLICY IF EXISTS "Profiles são visíveis para todos" ON public.profiles;

REVOKE SELECT ON public.profiles FROM anon;
REVOKE SELECT ON public.profiles FROM authenticated;

GRANT SELECT (id, user_id, name, city, region, is_admin, is_blocked, created_at, updated_at)
  ON public.profiles TO authenticated;
GRANT INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

CREATE POLICY "Perfis visíveis para usuários autenticados"
  ON public.profiles FOR SELECT TO authenticated USING (true);

-- Dono lê o próprio perfil completo (inclui whatsapp)
CREATE OR REPLACE FUNCTION public.get_my_profile()
RETURNS SETOF public.profiles
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM public.profiles WHERE user_id = auth.uid()
$$;
REVOKE EXECUTE ON FUNCTION public.get_my_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_profile() TO authenticated;

-- Admin lê todos os perfis completos
CREATE OR REPLACE FUNCTION public.admin_get_profiles()
RETURNS SETOF public.profiles
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM public.profiles
  WHERE public.has_role(auth.uid(), 'admin'::app_role)
$$;
REVOKE EXECUTE ON FUNCTION public.admin_get_profiles() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_get_profiles() TO authenticated;

-- 2) contact_reveals: registro de leads
CREATE TABLE IF NOT EXISTS public.contact_reveals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_type text NOT NULL CHECK (source_type IN ('listing','vehicle','job','candidate')),
  source_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.contact_reveals TO authenticated;
GRANT ALL ON public.contact_reveals TO service_role;

ALTER TABLE public.contact_reveals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Solicitante vê seus pedidos de contato"
  ON public.contact_reveals FOR SELECT TO authenticated
  USING (auth.uid() = requester_id);

CREATE POLICY "Anunciante vê os leads recebidos"
  ON public.contact_reveals FOR SELECT TO authenticated
  USING (auth.uid() = owner_id);

CREATE POLICY "Admins gerenciam pedidos de contato"
  ON public.contact_reveals FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX IF NOT EXISTS idx_contact_reveals_owner ON public.contact_reveals(owner_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_reveals_source ON public.contact_reveals(source_type, source_id);

-- 3) Admins podem moderar conteúdo
CREATE POLICY "Admins gerenciam anúncios"
  ON public.listings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins gerenciam veículos"
  ON public.vehicles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins gerenciam vagas"
  ON public.job_listings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins gerenciam talentos"
  ON public.job_candidates FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- ============ FASE C: PLANOS E DESTAQUE ============

CREATE TABLE IF NOT EXISTS public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  price_cents integer NOT NULL DEFAULT 0,
  max_active_listings integer,
  includes_featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.plans TO anon, authenticated;
GRANT ALL ON public.plans TO service_role;

ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Planos são públicos" ON public.plans FOR SELECT USING (true);
CREATE POLICY "Admins gerenciam planos" ON public.plans FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_plans_updated_at BEFORE UPDATE ON public.plans
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.plans (name, price_cents, max_active_listings, includes_featured)
VALUES ('Free', 0, 3, false), ('Pro', 2990, NULL, true)
ON CONFLICT (name) DO NOTHING;

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS plan_id uuid REFERENCES public.plans(id);
UPDATE public.profiles SET plan_id = (SELECT id FROM public.plans WHERE name = 'Free') WHERE plan_id IS NULL;
GRANT SELECT (plan_id) ON public.profiles TO authenticated;

ALTER TABLE public.vehicles
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS featured_until timestamptz;

ALTER TABLE public.listings
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS featured_until timestamptz;

CREATE INDEX IF NOT EXISTS idx_vehicles_featured ON public.vehicles(is_featured DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listings_featured ON public.listings(is_featured DESC, created_at DESC);