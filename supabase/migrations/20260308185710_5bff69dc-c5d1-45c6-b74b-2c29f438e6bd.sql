
-- Fix the permissive policy - restrict to service role only
DROP POLICY IF EXISTS "Service role can insert facebook posts" ON public.facebook_posts;
