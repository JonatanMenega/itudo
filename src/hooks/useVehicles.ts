import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Vehicle } from "@/types/vehicles";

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

      // Fetch profiles
      const vehiclesWithProfiles = await Promise.all(
        (data || []).map(async (item: any) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('id, user_id, name, whatsapp, city, region')
            .eq('user_id', item.user_id)
            .maybeSingle();
          return { ...item, profile: profileData } as Vehicle;
        })
      );

      return vehiclesWithProfiles;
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
        .select('id, user_id, name, whatsapp, city, region')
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
