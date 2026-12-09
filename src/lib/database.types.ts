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
      checkins: {
        Row: {
          checked_at: string
          checked_by: string | null
          gym_id: string
          id: string
          member_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          checked_by?: string | null
          gym_id: string
          id?: string
          member_id: string
          status: string
        }
        Update: {
          checked_at?: string
          checked_by?: string | null
          gym_id?: string
          id?: string
          member_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "checkins_member_id_gym_id_fkey"
            columns: ["member_id", "gym_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id", "gym_id"]
          },
        ]
      }
      exercises: {
        Row: {
          created_at: string
          equipment: string | null
          gym_id: string | null
          id: string
          images: string[]
          instructions: string | null
          level: string | null
          muscle_group: string
          name: string
          slug: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          equipment?: string | null
          gym_id?: string | null
          id?: string
          images?: string[]
          instructions?: string | null
          level?: string | null
          muscle_group: string
          name: string
          slug: string
          video_url?: string | null
        }
        Update: {
          created_at?: string
          equipment?: string | null
          gym_id?: string | null
          id?: string
          images?: string[]
          instructions?: string | null
          level?: string | null
          muscle_group?: string
          name?: string
          slug?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exercises_gym_id_fkey"
            columns: ["gym_id"]
            isOneToOne: false
            referencedRelation: "gyms"
            referencedColumns: ["id"]
          },
        ]
      }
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
          kiosk_token: string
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
          kiosk_token?: string
          brand_color?: string
          created_at?: string
          id?: string
          logo_url?: string | null
          name: string
          slug: string
          whatsapp_phone?: string | null
        }
        Update: {
          kiosk_token?: string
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
      members: {
        Row: {
          access_code: string | null
          archived_at: string | null
          birth_date: string | null
          card_token: string
          created_at: string
          dni: string | null
          email: string | null
          full_name: string
          gym_id: string
          id: string
          joined_at: string
          notes: string | null
          phone: string | null
          plan_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          access_code?: string | null
          archived_at?: string | null
          birth_date?: string | null
          card_token?: string
          created_at?: string
          dni?: string | null
          email?: string | null
          full_name: string
          gym_id: string
          id?: string
          joined_at?: string
          notes?: string | null
          phone?: string | null
          plan_id?: string | null
          user_id?: string | null
        }
        Update: {
          access_code?: string | null
          archived_at?: string | null
          birth_date?: string | null
          card_token?: string
          created_at?: string
          dni?: string | null
          email?: string | null
          full_name?: string
          gym_id?: string
          id?: string
          joined_at?: string
          notes?: string | null
          phone?: string | null
          plan_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "members_gym_id_fkey"
            columns: ["gym_id"]
            isOneToOne: false
            referencedRelation: "gyms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "members_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          gym_id: string
          id: string
          member_id: string
          method: Database["public"]["Enums"]["payment_method"]
          notes: string | null
          paid_at: string
          period_end: string
          period_start: string
          plan_id: string | null
          plan_name: string
          receipt_number: number
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          gym_id: string
          id?: string
          member_id: string
          method: Database["public"]["Enums"]["payment_method"]
          notes?: string | null
          paid_at?: string
          period_end: string
          period_start: string
          plan_id?: string | null
          plan_name: string
          receipt_number: number
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          gym_id?: string
          id?: string
          member_id?: string
          method?: Database["public"]["Enums"]["payment_method"]
          notes?: string | null
          paid_at?: string
          period_end?: string
          period_start?: string
          plan_id?: string | null
          plan_name?: string
          receipt_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "payments_gym_id_fkey"
            columns: ["gym_id"]
            isOneToOne: false
            referencedRelation: "gyms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          active: boolean
          created_at: string
          duration_days: number
          gym_id: string
          id: string
          name: string
          price: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          duration_days?: number
          gym_id: string
          id?: string
          name: string
          price: number
        }
        Update: {
          active?: boolean
          created_at?: string
          duration_days?: number
          gym_id?: string
          id?: string
          name?: string
          price?: number
        }
        Relationships: [
          {
            foreignKeyName: "plans_gym_id_fkey"
            columns: ["gym_id"]
            isOneToOne: false
            referencedRelation: "gyms"
            referencedColumns: ["id"]
          },
        ]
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
      routine_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          gym_id: string
          id: string
          member_id: string
          routine_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          gym_id: string
          id?: string
          member_id: string
          routine_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          gym_id?: string
          id?: string
          member_id?: string
          routine_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "routine_assignments_member_id_gym_id_fkey"
            columns: ["member_id", "gym_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id", "gym_id"]
          },
          {
            foreignKeyName: "routine_assignments_routine_id_gym_id_fkey"
            columns: ["routine_id", "gym_id"]
            isOneToOne: false
            referencedRelation: "routines"
            referencedColumns: ["id", "gym_id"]
          },
        ]
      }
      routine_items: {
        Row: {
          day: number
          exercise_id: string | null
          exercise_name: string
          gym_id: string
          id: string
          load: string | null
          notes: string | null
          position: number
          reps: string | null
          rest: string | null
          routine_id: string
          sets: string | null
        }
        ComputedFields: never
        Insert: {
          day: number
          exercise_id?: string | null
          exercise_name: string
          gym_id: string
          id?: string
          load?: string | null
          notes?: string | null
          position?: number
          reps?: string | null
          rest?: string | null
          routine_id: string
          sets?: string | null
        }
        Update: {
          day?: number
          exercise_id?: string | null
          exercise_name?: string
          gym_id?: string
          id?: string
          load?: string | null
          notes?: string | null
          position?: number
          reps?: string | null
          rest?: string | null
          routine_id?: string
          sets?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "routine_items_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routine_items_routine_id_gym_id_fkey"
            columns: ["routine_id", "gym_id"]
            isOneToOne: false
            referencedRelation: "routines"
            referencedColumns: ["id", "gym_id"]
          },
        ]
      }
      routines: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          gym_id: string
          goal: string | null
          id: string
          name: string
          notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          gym_id: string
          goal?: string | null
          id?: string
          name: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          gym_id?: string
          goal?: string | null
          id?: string
          name?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "routines_gym_id_fkey"
            columns: ["gym_id"]
            isOneToOne: false
            referencedRelation: "gyms"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      member_last_checkin: {
        Row: {
          gym_id: string | null
          last_checkin: string | null
          member_id: string | null
          visits_30d: number | null
        }
        Relationships: []
      }
      member_status: {
        Row: {
          gym_id: string | null
          member_id: string | null
          paid_until: string | null
          status: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "members_gym_id_fkey"
            columns: ["gym_id"]
            isOneToOne: false
            referencedRelation: "gyms"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      checkins_heatmap: {
        Args: { p_from: string; p_gym_id: string }
        Returns: { dow: number; hour: number; total: number }[]
      }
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
      kiosk_check_in: {
        Args: { p_code: string; p_token: string }
        Returns: { first_name: string; paid_until: string | null; repeated: boolean; status: string }[]
      }
      kiosk_info: {
        Args: { p_token: string }
        Returns: { brand_color: string; gym_name: string; logo_url: string | null }[]
      }
      register_payment: {
        Args: {
          p_amount: number
          p_member_id: string
          p_method: Database["public"]["Enums"]["payment_method"]
          p_notes?: string
          p_paid_at?: string
          p_plan_id: string
        }
        Returns: Database["public"]["Tables"]["payments"]["Row"]
        SetofOptions: {
          from: "*"
          to: "payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      revenue_by_month: {
        Args: { p_from: string; p_gym_id: string }
        Returns: {
          method: Database["public"]["Enums"]["payment_method"]
          month: string
          payments: number
          total: number
        }[]
      }
      verify_card: {
        Args: { p_token: string }
        Returns: {
          brand_color: string
          first_name: string
          gym_name: string
          paid_until: string
          valid: boolean
        }[]
      }
    }
    Enums: {
      gym_role: "owner" | "trainer" | "member"
      payment_method: "cash" | "transfer" | "mercadopago"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type GymRole = Database["public"]["Enums"]["gym_role"]
export type PaymentMethod = Database["public"]["Enums"]["payment_method"]
