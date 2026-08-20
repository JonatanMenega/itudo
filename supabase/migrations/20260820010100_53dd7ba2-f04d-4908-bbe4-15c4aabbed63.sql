-- Recria as políticas de UPDATE adicionando WITH CHECK para evitar alteração de user_id

-- listings
DROP POLICY IF EXISTS "Usuários podem editar seus anúncios" ON public.listings;
CREATE POLICY "Usuários podem editar seus anúncios"
ON public.listings FOR UPDATE TO public
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- job_listings
DROP POLICY IF EXISTS "Users can update their job listings" ON public.job_listings;
CREATE POLICY "Users can update their job listings"
ON public.job_listings FOR UPDATE TO public
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- vehicles
DROP POLICY IF EXISTS "Usuários podem editar seus veículos" ON public.vehicles;
CREATE POLICY "Usuários podem editar seus veículos"
ON public.vehicles FOR UPDATE TO public
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- profiles
DROP POLICY IF EXISTS "Usuários podem editar seu perfil" ON public.profiles;
CREATE POLICY "Usuários podem editar seu perfil"
ON public.profiles FOR UPDATE TO public
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);