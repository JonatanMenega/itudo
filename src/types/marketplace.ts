export interface Profile {
  id: string;
  user_id: string;
  whatsapp: string;
  name: string;
  city?: string;
  region?: string;
  is_admin: boolean;
  is_blocked: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  type: 'produto' | 'servico';
  icon?: string;
  created_at: string;
}

export interface ListingVideo {
  id: string;
  listing_id: string;
  url: string;
  video_type: 'upload' | 'external';
  thumbnail_url?: string;
  created_at: string;
}

export interface Listing {
  id: string;
  user_id: string;
  category_id: string;
  title: string;
  description: string;
  type: 'produto' | 'servico';
  price?: number;
  city?: string;
  region?: string;
  status: 'pending' | 'active' | 'paused' | 'removed';
  views_count: number;
  shares_count: number;
  content_hash?: string;
  created_at: string;
  updated_at: string;
  expires_at?: string;
  category?: Category;
  images?: ListingImage[];
  videos?: ListingVideo[];
  profile?: Profile;
}

export interface ListingImage {
  id: string;
  listing_id: string;
  url: string;
  image_hash?: string;
  is_primary: boolean;
  created_at: string;
}

export interface ListingShare {
  id: string;
  listing_id: string;
  platform: string;
  shared_at: string;
}

export type SharePlatform = 'whatsapp' | 'facebook' | 'twitter' | 'linkedin' | 'telegram' | 'instagram' | 'tiktok' | 'copy';
