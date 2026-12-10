DROP POLICY IF EXISTS "Perfis visíveis para usuários autenticados" ON public.profiles;
CREATE POLICY "Dono ou admin veem perfil" ON public.profiles FOR SELECT TO authenticated
USING ((select auth.uid()) = user_id OR (select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.get_public_profiles(_user_ids uuid[])
RETURNS TABLE(id uuid, user_id uuid, name varchar, city varchar, region varchar)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT p.id, p.user_id, p.name, p.city, p.region FROM public.profiles p WHERE p.user_id = ANY(_user_ids) $$;
REVOKE EXECUTE ON FUNCTION public.get_public_profiles(uuid[]) FROM public;
GRANT EXECUTE ON FUNCTION public.get_public_profiles(uuid[]) TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "Compartilhamentos são públicos para leitura" ON public.listing_shares;
CREATE POLICY "Dono do anúncio vê compartilhamentos" ON public.listing_shares FOR SELECT TO authenticated
USING (listing_id IN (SELECT l.id FROM public.listings l WHERE l.user_id = (select auth.uid())) OR (select public.has_role((select auth.uid()), 'admin')));

DROP POLICY IF EXISTS "Auth users upload candidates" ON storage.objects;
DROP POLICY IF EXISTS "Users delete own candidate files" ON storage.objects;
DROP POLICY IF EXISTS "Upload de imagens de veículos" ON storage.objects;
DROP POLICY IF EXISTS "Deletar imagens de veículos" ON storage.objects;
DROP POLICY IF EXISTS "Usuários autenticados podem fazer upload" ON storage.objects;
DROP POLICY IF EXISTS "Usuários podem deletar suas imagens" ON storage.objects;

CREATE POLICY "Candidates insert own folder" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'candidates' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Candidates update own folder" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'candidates' AND (storage.foldername(name))[1] = (select auth.uid())::text)
WITH CHECK (bucket_id = 'candidates' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Candidates delete own folder" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'candidates' AND ((storage.foldername(name))[1] = (select auth.uid())::text OR (select public.has_role((select auth.uid()), 'admin'))));

CREATE POLICY "Vehicles insert owned" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'vehicles' AND ((storage.foldername(name))[1] = (select auth.uid())::text
  OR (storage.foldername(name))[1] IN (SELECT v.id::text FROM public.vehicles v WHERE v.user_id = (select auth.uid()))
  OR (select public.has_role((select auth.uid()), 'admin'))));
CREATE POLICY "Vehicles delete owned" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'vehicles' AND ((storage.foldername(name))[1] = (select auth.uid())::text
  OR (storage.foldername(name))[1] IN (SELECT v.id::text FROM public.vehicles v WHERE v.user_id = (select auth.uid()))
  OR (select public.has_role((select auth.uid()), 'admin'))));

CREATE POLICY "Listings insert owned" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'listings' AND ((storage.foldername(name))[1] = (select auth.uid())::text
  OR (storage.foldername(name))[1] IN (SELECT l.id::text FROM public.listings l WHERE l.user_id = (select auth.uid()))
  OR (select public.has_role((select auth.uid()), 'admin'))));
CREATE POLICY "Listings delete owned" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'listings' AND ((storage.foldername(name))[1] = (select auth.uid())::text
  OR (storage.foldername(name))[1] IN (SELECT l.id::text FROM public.listings l WHERE l.user_id = (select auth.uid()))
  OR (select public.has_role((select auth.uid()), 'admin'))));