import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Vehicle } from "@/types/vehicles";

type PublicProfile = {
  id: string;
  user_id: string;
  name: string;
  city: string | null;
  region: string | null;
};

/**
 * Busca em lote os perfis públicos (sem WhatsApp) dos donos dos veículos.
 * Substitui o antigo N+1 (uma query por veículo).
 */
async function fetchProfilesByUserIds(userIds: string[]) {
  const unique = [...new Set(userIds.filter(Boolean))];
  if (unique.length === 0) return new Map<string, PublicProfile>();

  const { data } = await supabase
    .from('profiles')
    .select('id, user_id, name, city, region')
    .in('user_id', unique);

  return new Map((data || []).map((p) => [p.user_id as string, p as PublicProfile]));
}

export function useVehicles(filters?: {
  brand?: string;
  search?: string;
  city?: string;
  region?: string;
  minPrice?: number;
  maxPrice?: number;
  minYear?: number;
  maxYear?: number;
}) {
  return useQuery({
    queryKey: ['vehicles', filters],
    queryFn: async () => {
      let query = supabase
        .from('vehicles')
        .select(`*, images:vehicle_images(*)`)
        .eq('status', 'active')
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });

      if (filters?.brand) query = query.eq('brand', filters.brand);
      if (filters?.search) {
        query = query.or(`brand.ilike.%${filters.search}%,model.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }
      if (filters?.city) query = query.ilike('city', `%${filters.city}%`);
      if (filters?.region) query = query.eq('region', filters.region);
      if (filters?.minPrice) query = query.gte('price', filters.minPrice);
      if (filters?.maxPrice) query = query.lte('price', filters.maxPrice);
      if (filters?.minYear) query = query.gte('year', filters.minYear);
      if (filters?.maxYear) query = query.lte('year', filters.maxYear);

      const { data, error } = await query;
      if (error) throw error;

      const rows = (data || []) as any[];
      const profiles = await fetchProfilesByUserIds(rows.map((v) => v.user_id));

      const now = Date.now();
      return rows
        .map((item) => ({ ...item, profile: profiles.get(item.user_id) ?? null }) as Vehicle)
        .sort((a, b) => {
          const aFeat = a.is_featured && (!a.featured_until || new Date(a.featured_until).getTime() > now);
          const bFeat = b.is_featured && (!b.featured_until || new Date(b.featured_until).getTime() > now);
          if (aFeat !== bFeat) return aFeat ? -1 : 1;
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });
    },
  });
}

export function useVehicle(id: string) {
  return useQuery({
    queryKey: ['vehicle', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('vehicles')
        .select(`*, images:vehicle_images(*)`)
        .eq('id', id)
        .single();

      if (error) throw error;

      const { data: profileData } = await supabase
        .from('profiles')
        .select('id, user_id, name, city, region')
        .eq('user_id', data.user_id)
        .maybeSingle();

      // Increment views
      await supabase
        .from('vehicles')
        .update({ views_count: (data.views_count || 0) + 1 })
        .eq('id', id);

      return { ...data, profile: profileData } as Vehicle;
    },
    enabled: !!id,
  });
}

export function useMyVehicles() {
  return useQuery({
    queryKey: ['my-vehicles'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Não autenticado');

      const { data, error } = await supabase
        .from('vehicles')
        .select(`*, images:vehicle_images(*)`)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as unknown as Vehicle[];
    },
  });
}
