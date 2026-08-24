import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface PlanLimitInfo {
  planName: string;
  maxActiveListings: number | null;
  includesFeatured: boolean;
  activeCount: number;
  reachedLimit: boolean;
}

/**
 * Verifica quantos anúncios ativos o usuário possui (anúncios + veículos + vagas)
 * e compara com o limite do plano atual.
 */
export function usePlanLimit() {
  return useQuery({
    queryKey: ['plan-limit'],
    queryFn: async (): Promise<PlanLimitInfo | null> => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data: profileRows } = await supabase.rpc('get_my_profile');
      const profile = Array.isArray(profileRows) ? profileRows[0] : profileRows;

      let plan: { name: string; max_active_listings: number | null; includes_featured: boolean } | null = null;

      if (profile?.plan_id) {
        const { data } = await supabase
          .from('plans')
          .select('name, max_active_listings, includes_featured')
          .eq('id', profile.plan_id)
          .maybeSingle();
        plan = data;
      }

      if (!plan) {
        const { data } = await supabase
          .from('plans')
          .select('name, max_active_listings, includes_featured')
          .eq('name', 'Free')
          .maybeSingle();
        plan = data;
      }

      const [listingsRes, vehiclesRes, jobsRes] = await Promise.all([
        supabase.from('listings').select('id', { count: 'exact', head: true })
          .eq('user_id', user.id).eq('status', 'active'),
        supabase.from('vehicles').select('id', { count: 'exact', head: true })
          .eq('user_id', user.id).eq('status', 'active'),
        supabase.from('job_listings').select('id', { count: 'exact', head: true })
          .eq('user_id', user.id).eq('status', 'active'),
      ]);

      const activeCount =
        (listingsRes.count || 0) + (vehiclesRes.count || 0) + (jobsRes.count || 0);
      const maxActiveListings = plan?.max_active_listings ?? null;

      return {
        planName: plan?.name || 'Free',
        maxActiveListings,
        includesFeatured: plan?.includes_featured ?? false,
        activeCount,
        reachedLimit: maxActiveListings !== null && activeCount >= maxActiveListings,
      };
    },
  });
}
