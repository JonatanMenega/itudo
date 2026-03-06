import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Listing, Category, Profile, ListingImage, ListingVideo } from "@/types/marketplace";

interface ListingWithRelations {
  id: string;
  user_id: string;
  category_id: string;
  title: string;
  description: string;
  type: string;
  price: number | null;
  city: string | null;
  region: string | null;
  status: string;
  views_count: number;
  shares_count: number;
  content_hash: string | null;
  created_at: string;
  updated_at: string;
  expires_at: string | null;
  category: Category | null;
  images: ListingImage[];
  videos: ListingVideo[];
  profiles: Profile | null;
}

function mapToListing(item: ListingWithRelations): Listing {
  return {
    id: item.id,
    user_id: item.user_id,
    category_id: item.category_id,
    title: item.title,
    description: item.description,
    type: item.type as 'produto' | 'servico',
    price: item.price ?? undefined,
    city: item.city ?? undefined,
    region: item.region ?? undefined,
    status: item.status as 'pending' | 'active' | 'paused' | 'removed',
    views_count: item.views_count,
    shares_count: item.shares_count,
    content_hash: item.content_hash ?? undefined,
    created_at: item.created_at,
    updated_at: item.updated_at,
    expires_at: item.expires_at ?? undefined,
    category: item.category ?? undefined,
    images: item.images,
    videos: item.videos || [],
    profile: item.profiles ?? undefined,
  };
}

export function useListings(filters?: {
  category?: string;
  type?: 'produto' | 'servico';
  search?: string;
  city?: string;
  region?: string;
}) {
  return useQuery({
    queryKey: ['listings', filters],
    queryFn: async () => {
      let query = supabase
        .from('listings')
        .select(`
          *,
          category:categories(*),
          images:listing_images(*),
          videos:listing_videos(*)
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (filters?.category) {
        query = query.eq('category_id', filters.category);
      }
      
      if (filters?.type) {
        query = query.eq('type', filters.type);
      }
      
      if (filters?.search) {
        query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }
      
      if (filters?.city) {
        query = query.ilike('city', `%${filters.city}%`);
      }
      
      if (filters?.region) {
        query = query.eq('region', filters.region);
      }

      const { data, error } = await query;
      
      if (error) throw error;
      
      // Fetch profiles separately for each listing
      const listingsWithProfiles = await Promise.all(
        (data || []).map(async (item) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', item.user_id)
            .maybeSingle();
          
          return {
            ...item,
            profiles: profileData,
          };
        })
      );
      
      return (listingsWithProfiles as unknown as ListingWithRelations[]).map(mapToListing);
    },
  });
}

export function useListing(id: string) {
  return useQuery({
    queryKey: ['listing', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('listings')
        .select(`
          *,
          category:categories(*),
          images:listing_images(*),
          videos:listing_videos(*)
        `)
        .eq('id', id)
        .single();
      
      if (error) throw error;
      
      // Fetch profile separately
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', data.user_id)
        .maybeSingle();
      
      // Incrementar visualizações
      await supabase
        .from('listings')
        .update({ views_count: (data.views_count || 0) + 1 })
        .eq('id', id);
      
      return mapToListing({
        ...data,
        profiles: profileData,
      } as unknown as ListingWithRelations);
    },
    enabled: !!id,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');
      
      if (error) throw error;
      return data as Category[];
    },
  });
}

export function useMyListings() {
  return useQuery({
    queryKey: ['my-listings'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Não autenticado');

      const { data, error } = await supabase
        .from('listings')
        .select(`
          *,
          category:categories(*),
          images:listing_images(*),
          videos:listing_videos(*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as unknown as Listing[];
    },
  });
}

export function useCreateListing() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (listing: Omit<Listing, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'views_count' | 'shares_count' | 'status'>) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Não autenticado');

      const { data, error } = await supabase
        .from('listings')
        .insert({
          title: listing.title,
          description: listing.description,
          type: listing.type,
          category_id: listing.category_id,
          price: listing.price,
          city: listing.city,
          region: listing.region,
          user_id: user.id,
          status: 'active',
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      queryClient.invalidateQueries({ queryKey: ['my-listings'] });
    },
  });
}
