export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          name: string
          slug: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          name: string
          slug: string
          type: string
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          name?: string
          slug?: string
          type?: string
        }
        Relationships: []
      }
      contact_reveals: {
        Row: {
          created_at: string
          id: string
          owner_id: string
          requester_id: string
          source_id: string
          source_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          owner_id: string
          requester_id: string
          source_id: string
          source_type: string
        }
        Update: {
          created_at?: string
          id?: string
          owner_id?: string
          requester_id?: string
          source_id?: string
          source_type?: string
        }
        Relationships: []
      }
      facebook_posts: {
        Row: {
          content: string
          created_at: string
          hashtags: string | null
          id: string
          posted_at: string | null
          source_id: string
          source_type: string
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          hashtags?: string | null
          id?: string
          posted_at?: string | null
          source_id: string
          source_type: string
          status?: string
          title: string
        }
        Update: {
          content?: string
          created_at?: string
          hashtags?: string | null
          id?: string
          posted_at?: string | null
          source_id?: string
          source_type?: string
          status?: string
          title?: string
        }
        Relationships: []
      }
      job_applications: {
        Row: {
          applied_at: string
          candidate_id: string
          id: string
          job_id: string
          message: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          applied_at?: string
          candidate_id: string
          id?: string
          job_id: string
          message?: string | null
          status?: string | null
        }
        Update: {
          applied_at?: string
          candidate_id?: string
          id?: string
          job_id?: string
          message?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "job_candidates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      job_candidates: {
        Row: {
          availability: string | null
          certificates: string[] | null
          city: string | null
          contacts_count: number | null
          created_at: string
          description: string
          education: string | null
          experience_years: number | null
          id: string
          is_available: boolean | null
          photo_url: string | null
          profile_id: string | null
          region: string | null
          resume_url: string | null
          salary_expectation: number | null
          skills: string[] | null
          title: string
          updated_at: string
          user_id: string
          views_count: number | null
          work_type: string[] | null
        }
        ComputedFields: never
        Insert: {
          availability?: string | null
          certificates?: string[] | null
          city?: string | null
          contacts_count?: number | null
          created_at?: string
          description: string
          education?: string | null
          experience_years?: number | null
          id?: string
          is_available?: boolean | null
          photo_url?: string | null
          profile_id?: string | null
          region?: string | null
          resume_url?: string | null
          salary_expectation?: number | null
          skills?: string[] | null
          title: string
          updated_at?: string
          user_id: string
          views_count?: number | null
          work_type?: string[] | null
        }
        Update: {
          availability?: string | null
          certificates?: string[] | null
          city?: string | null
          contacts_count?: number | null
          created_at?: string
          description?: string
          education?: string | null
          experience_years?: number | null
          id?: string
          is_available?: boolean | null
          photo_url?: string | null
          profile_id?: string | null
          region?: string | null
          resume_url?: string | null
          salary_expectation?: number | null
          skills?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
          views_count?: number | null
          work_type?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "job_candidates_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      job_listings: {
        Row: {
          applications_count: number | null
          benefits: string | null
          city: string | null
          company_name: string | null
          created_at: string
          description: string
          expires_at: string | null
          id: string
          job_type: string
          region: string | null
          requirements: string | null
          salary_max: number | null
          salary_min: number | null
          status: string | null
          title: string
          updated_at: string
          user_id: string
          views_count: number | null
        }
        ComputedFields: never
        Insert: {
          applications_count?: number | null
          benefits?: string | null
          city?: string | null
          company_name?: string | null
          created_at?: string
          description: string
          expires_at?: string | null
          id?: string
          job_type?: string
          region?: string | null
          requirements?: string | null
          salary_max?: number | null
          salary_min?: number | null
          status?: string | null
          title: string
          updated_at?: string
          user_id: string
          views_count?: number | null
        }
        Update: {
          applications_count?: number | null
          benefits?: string | null
          city?: string | null
          company_name?: string | null
          created_at?: string
          description?: string
          expires_at?: string | null
          id?: string
          job_type?: string
          region?: string | null
          requirements?: string | null
          salary_max?: number | null
          salary_min?: number | null
          status?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          views_count?: number | null
        }
        Relationships: []
      }
      listing_images: {
        Row: {
          created_at: string
          id: string
          image_hash: string | null
          is_primary: boolean | null
          listing_id: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_hash?: string | null
          is_primary?: boolean | null
          listing_id: string
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          image_hash?: string | null
          is_primary?: boolean | null
          listing_id?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_images_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_shares: {
        Row: {
          id: string
          listing_id: string
          platform: string
          shared_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          listing_id: string
          platform: string
          shared_at?: string
        }
        Update: {
          id?: string
          listing_id?: string
          platform?: string
          shared_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_shares_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_videos: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          thumbnail_url: string | null
          url: string
          video_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          thumbnail_url?: string | null
          url: string
          video_type?: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          thumbnail_url?: string | null
          url?: string
          video_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_videos_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          category_id: string
          city: string | null
          content_hash: string | null
          created_at: string
          description: string
          expires_at: string | null
          featured_until: string | null
          id: string
          is_featured: boolean
          price: number | null
          region: string | null
          shares_count: number | null
          status: string | null
          title: string
          type: string
          updated_at: string
          user_id: string
          views_count: number | null
        }
        ComputedFields: never
        Insert: {
          category_id: string
          city?: string | null
          content_hash?: string | null
          created_at?: string
          description: string
          expires_at?: string | null
          featured_until?: string | null
          id?: string
          is_featured?: boolean
          price?: number | null
          region?: string | null
          shares_count?: number | null
          status?: string | null
          title: string
          type: string
          updated_at?: string
          user_id: string
          views_count?: number | null
        }
        Update: {
          category_id?: string
          city?: string | null
          content_hash?: string | null
          created_at?: string
          description?: string
          expires_at?: string | null
          featured_until?: string | null
          id?: string
          is_featured?: boolean
          price?: number | null
          region?: string | null
          shares_count?: number | null
          status?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
          views_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "listings_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          created_at: string
          id: string
          includes_featured: boolean
          max_active_listings: number | null
          name: string
          price_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          includes_featured?: boolean
          max_active_listings?: number | null
          name: string
          price_cents?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          includes_featured?: boolean
          max_active_listings?: number | null
          name?: string
          price_cents?: number
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          city: string | null
          created_at: string
          id: string
          is_admin: boolean | null
          is_blocked: boolean | null
          name: string
          plan_id: string | null
          region: string | null
          updated_at: string
          user_id: string | null
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          id?: string
          is_admin?: boolean | null
          is_blocked?: boolean | null
          name: string
          plan_id?: string | null
          region?: string | null
          updated_at?: string
          user_id?: string | null
          whatsapp: string
        }
        Update: {
          city?: string | null
          created_at?: string
          id?: string
          is_admin?: boolean | null
          is_blocked?: boolean | null
          name?: string
          plan_id?: string | null
          region?: string | null
          updated_at?: string
          user_id?: string | null
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vehicle_images: {
        Row: {
          created_at: string
          id: string
          is_primary: boolean | null
          url: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_primary?: boolean | null
          url: string
          vehicle_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_primary?: boolean | null
          url?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_images_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          body_type: string | null
          brand: string
          cautelar_url: string | null
          cautelar_verified: boolean | null
          city: string | null
          color: string | null
          created_at: string
          description: string | null
          expires_at: string | null
          featured_until: string | null
          fuel_type: string | null
          id: string
          is_featured: boolean
          mileage: number | null
          model: string
          optional_features: string[] | null
          price: number | null
          region: string | null
          shares_count: number | null
          status: string | null
          transmission: string | null
          updated_at: string
          user_id: string
          version: string | null
          views_count: number | null
          year: number
        }
        ComputedFields: never
        Insert: {
          body_type?: string | null
          brand: string
          cautelar_url?: string | null
          cautelar_verified?: boolean | null
          city?: string | null
          color?: string | null
          created_at?: string
          description?: string | null
          expires_at?: string | null
          featured_until?: string | null
          fuel_type?: string | null
          id?: string
          is_featured?: boolean
          mileage?: number | null
          model: string
          optional_features?: string[] | null
          price?: number | null
          region?: string | null
          shares_count?: number | null
          status?: string | null
          transmission?: string | null
          updated_at?: string
          user_id: string
          version?: string | null
          views_count?: number | null
          year: number
        }
        Update: {
          body_type?: string | null
          brand?: string
          cautelar_url?: string | null
          cautelar_verified?: boolean | null
          city?: string | null
          color?: string | null
          created_at?: string
          description?: string | null
          expires_at?: string | null
          featured_until?: string | null
          fuel_type?: string | null
          id?: string
          is_featured?: boolean
          mileage?: number | null
          model?: string
          optional_features?: string[] | null
          price?: number | null
          region?: string | null
          shares_count?: number | null
          status?: string | null
          transmission?: string | null
          updated_at?: string
          user_id?: string
          version?: string | null
          views_count?: number | null
          year?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_get_profiles: {
        Args: Record<PropertyKey, never>
        Returns: {
          city: string | null
          created_at: string
          id: string
          is_admin: boolean | null
          is_blocked: boolean | null
          name: string
          plan_id: string | null
          region: string | null
          updated_at: string
          user_id: string | null
          whatsapp: string
        }[]
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_my_profile: {
        Args: Record<PropertyKey, never>
        Returns: {
          city: string | null
          created_at: string
          id: string
          is_admin: boolean | null
          is_blocked: boolean | null
          name: string
          plan_id: string | null
          region: string | null
          updated_at: string
          user_id: string | null
          whatsapp: string
        }[]
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_public_profiles: {
        Args: { _user_ids: string[] }
        Returns: {
          city: string
          id: string
          name: string
          region: string
          user_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
