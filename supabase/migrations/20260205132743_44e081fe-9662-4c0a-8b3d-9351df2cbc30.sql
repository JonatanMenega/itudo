-- Corrigir search_path da função
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Corrigir política permissiva de listing_shares - restringir a anúncios ativos
DROP POLICY IF EXISTS "Qualquer um pode registrar compartilhamento" ON public.listing_shares;
CREATE POLICY "Compartilhamentos de anúncios ativos" ON public.listing_shares 
FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND status = 'active')
);