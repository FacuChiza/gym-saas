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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      gym_memberships: {
        Row: {
          created_at: string
          gym_id: string
          id: string
          role: Database["public"]["Enums"]["gym_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gym_id: string
          id?: string
          role: Database["public"]["Enums"]["gym_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          gym_id?: string
          id?: string
          role?: Database["public"]["Enums"]["gym_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gym_memberships_gym_id_fkey"
            columns: ["gym_id"]
            isOneToOne: false
            referencedRelation: "gyms"
            referencedColumns: ["id"]
          },
        ]
      }
      gyms: {
        Row: {
          brand_color: string
          created_at: string
          id: string
          logo_url: string | null
          name: string
          slug: string
          whatsapp_phone: string | null
        }
        ComputedFields: never
        Insert: {
          brand_color?: string
          created_at?: string
          id?: string
          logo_url?: string | null
          name: string
          slug: string
          whatsapp_phone?: string | null
        }
        Update: {
          brand_color?: string
          created_at?: string
          id?: string
          logo_url?: string | null
          name?: string
          slug?: string
          whatsapp_phone?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string
          id: string
          phone?: string | null
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_gym: {
        Args: { p_name: string; p_slug: string }
        Returns: {
          brand_color: string
          created_at: string
          id: string
          logo_url: string | null
          name: string
          slug: string
          whatsapp_phone: string | null
        }
        SetofOptions: {
          from: "*"
          to: "gyms"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      gym_branding: {
        Args: { p_slug: string }
        Returns: {
          brand_color: string
          id: string
          logo_url: string
          name: string
          slug: string
        }[]
      }
      has_gym_role: {
        Args: {
          p_gym_id: string
          p_roles: Database["public"]["Enums"]["gym_role"][]
        }
        Returns: boolean
      }
      is_gym_user: { Args: { p_gym_id: string }; Returns: boolean }
    }
    Enums: {
      gym_role: "owner" | "trainer" | "member"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type GymRole = Database["public"]["Enums"]["gym_role"]
