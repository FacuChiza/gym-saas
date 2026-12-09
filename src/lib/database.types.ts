// Escrito a mano a partir de supabase/migrations. Regenerar con `pnpm db:types` cuando haya proyecto.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type GymRole = "owner" | "trainer" | "member";

type GymRow = {
  id: string;
  slug: string;
  name: string;
  logo_url: string | null;
  brand_color: string;
  whatsapp_phone: string | null;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      gyms: {
        Row: GymRow;
        Insert: {
          id?: string;
          slug: string;
          name: string;
          logo_url?: string | null;
          brand_color?: string;
          whatsapp_phone?: string | null;
          created_at?: string;
        };
        Update: {
          slug?: string;
          name?: string;
          logo_url?: string | null;
          brand_color?: string;
          whatsapp_phone?: string | null;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string;
          phone: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          phone?: string | null;
          created_at?: string;
        };
        Update: { full_name?: string; phone?: string | null };
        Relationships: [];
      };
      gym_memberships: {
        Row: {
          id: string;
          gym_id: string;
          user_id: string;
          role: GymRole;
          created_at: string;
        };
        Insert: {
          id?: string;
          gym_id: string;
          user_id: string;
          role: GymRole;
          created_at?: string;
        };
        Update: { role?: GymRole };
        Relationships: [
          {
            foreignKeyName: "gym_memberships_gym_id_fkey";
            columns: ["gym_id"];
            isOneToOne: false;
            referencedRelation: "gyms";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      create_gym: { Args: { p_name: string; p_slug: string }; Returns: GymRow };
      gym_branding: {
        Args: { p_slug: string };
        Returns: Pick<
          GymRow,
          "id" | "slug" | "name" | "logo_url" | "brand_color"
        >[];
      };
      has_gym_role: {
        Args: { p_gym_id: string; p_roles: GymRole[] };
        Returns: boolean;
      };
      is_gym_user: { Args: { p_gym_id: string }; Returns: boolean };
    };
    Enums: { gym_role: GymRole };
    CompositeTypes: { [_ in never]: never };
  };
};
