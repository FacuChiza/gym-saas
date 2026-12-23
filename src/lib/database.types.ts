export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "account_entries": {
                  Row: {
                    "amount": number,"concept": string,"created_at": string,"created_by": string | null,"entry_date": string,"gym_id": string,"id": string,"kind": Database["public"]['Enums']["account_entry_kind"],"member_id": string,"method": Database["public"]['Enums']["payment_method"] | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"concept": string,"created_at"?: string,"created_by"?: string | null,"entry_date"?: string,"gym_id": string,"id"?: string,"kind": Database["public"]['Enums']["account_entry_kind"],"member_id": string,"method"?: Database["public"]['Enums']["payment_method"] | null
                  }
                  Update: {
                    "amount"?: number,"concept"?: string,"created_at"?: string,"created_by"?: string | null,"entry_date"?: string,"gym_id"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["account_entry_kind"],"member_id"?: string,"method"?: Database["public"]['Enums']["payment_method"] | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "account_entries_member_id_gym_id_fkey"
      columns: ["member_id","gym_id"]
isOneToOne: false
      referencedRelation: "member_status"
      referencedColumns: ["member_id","gym_id"]
    },{
      foreignKeyName: "account_entries_member_id_gym_id_fkey"
      columns: ["member_id","gym_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id","gym_id"]
    }
                  ]
                },"checkins": {
                  Row: {
                    "checked_at": string,"checked_by": string | null,"gym_id": string,"id": string,"member_id": string,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "checked_at"?: string,"checked_by"?: string | null,"gym_id": string,"id"?: string,"member_id": string,"status": string
                  }
                  Update: {
                    "checked_at"?: string,"checked_by"?: string | null,"gym_id"?: string,"id"?: string,"member_id"?: string,"status"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "checkins_member_id_gym_id_fkey"
      columns: ["member_id","gym_id"]
isOneToOne: false
      referencedRelation: "member_status"
      referencedColumns: ["member_id","gym_id"]
    },{
      foreignKeyName: "checkins_member_id_gym_id_fkey"
      columns: ["member_id","gym_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id","gym_id"]
    }
                  ]
                },"class_bookings": {
                  Row: {
                    "class_date": string,"class_id": string,"created_at": string,"created_by": string | null,"gym_id": string,"id": string,"member_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "class_date": string,"class_id": string,"created_at"?: string,"created_by"?: string | null,"gym_id": string,"id"?: string,"member_id": string
                  }
                  Update: {
                    "class_date"?: string,"class_id"?: string,"created_at"?: string,"created_by"?: string | null,"gym_id"?: string,"id"?: string,"member_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "class_bookings_class_id_gym_id_fkey"
      columns: ["class_id","gym_id"]
isOneToOne: false
      referencedRelation: "gym_classes"
      referencedColumns: ["id","gym_id"]
    },{
      foreignKeyName: "class_bookings_member_id_gym_id_fkey"
      columns: ["member_id","gym_id"]
isOneToOne: false
      referencedRelation: "member_status"
      referencedColumns: ["member_id","gym_id"]
    },{
      foreignKeyName: "class_bookings_member_id_gym_id_fkey"
      columns: ["member_id","gym_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id","gym_id"]
    }
                  ]
                },"exercises": {
                  Row: {
                    "created_at": string,"equipment": string | null,"gym_id": string | null,"id": string,"images": (string)[],"instructions": string | null,"level": string | null,"muscle_group": string,"name": string,"slug": string,"video_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"equipment"?: string | null,"gym_id"?: string | null,"id"?: string,"images"?: (string)[],"instructions"?: string | null,"level"?: string | null,"muscle_group": string,"name": string,"slug": string,"video_url"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"equipment"?: string | null,"gym_id"?: string | null,"id"?: string,"images"?: (string)[],"instructions"?: string | null,"level"?: string | null,"muscle_group"?: string,"name"?: string,"slug"?: string,"video_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "exercises_gym_id_fkey"
      columns: ["gym_id"]
isOneToOne: false
      referencedRelation: "gyms"
      referencedColumns: ["id"]
    }
                  ]
                },"expenses": {
                  Row: {
                    "amount": number,"category": string,"created_at": string,"created_by": string | null,"description": string | null,"gym_id": string,"id": string,"spent_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"category": string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"gym_id": string,"id"?: string,"spent_at"?: string
                  }
                  Update: {
                    "amount"?: number,"category"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"gym_id"?: string,"id"?: string,"spent_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "expenses_gym_id_fkey"
      columns: ["gym_id"]
isOneToOne: false
      referencedRelation: "gyms"
      referencedColumns: ["id"]
    }
                  ]
                },"gym_classes": {
                  Row: {
                    "active": boolean,"capacity": number,"coach": string | null,"created_at": string,"duration_min": number,"gym_id": string,"id": string,"name": string,"start_time": string,"weekday": number
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"capacity": number,"coach"?: string | null,"created_at"?: string,"duration_min"?: number,"gym_id": string,"id"?: string,"name": string,"start_time": string,"weekday": number
                  }
                  Update: {
                    "active"?: boolean,"capacity"?: number,"coach"?: string | null,"created_at"?: string,"duration_min"?: number,"gym_id"?: string,"id"?: string,"name"?: string,"start_time"?: string,"weekday"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "gym_classes_gym_id_fkey"
      columns: ["gym_id"]
isOneToOne: false
      referencedRelation: "gyms"
      referencedColumns: ["id"]
    }
                  ]
                },"gym_memberships": {
                  Row: {
                    "created_at": string,"gym_id": string,"id": string,"role": Database["public"]['Enums']["gym_role"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"gym_id": string,"id"?: string,"role": Database["public"]['Enums']["gym_role"],"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"gym_id"?: string,"id"?: string,"role"?: Database["public"]['Enums']["gym_role"],"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "gym_memberships_gym_id_fkey"
      columns: ["gym_id"]
isOneToOne: false
      referencedRelation: "gyms"
      referencedColumns: ["id"]
    }
                  ]
                },"gyms": {
                  Row: {
                    "brand_color": string,"created_at": string,"id": string,"kiosk_token": string,"logo_url": string | null,"name": string,"slug": string,"suspended_at": string | null,"whatsapp_phone": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "brand_color"?: string,"created_at"?: string,"id"?: string,"kiosk_token"?: string,"logo_url"?: string | null,"name": string,"slug": string,"suspended_at"?: string | null,"whatsapp_phone"?: string | null
                  }
                  Update: {
                    "brand_color"?: string,"created_at"?: string,"id"?: string,"kiosk_token"?: string,"logo_url"?: string | null,"name"?: string,"slug"?: string,"suspended_at"?: string | null,"whatsapp_phone"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"kiosk_failures": {
                  Row: {
                    "at": string,"gym_id": string,"id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "at"?: string,"gym_id": string,"id"?: never
                  }
                  Update: {
                    "at"?: string,"gym_id"?: string,"id"?: never
                  }
                  Relationships: [
                    {
      foreignKeyName: "kiosk_failures_gym_id_fkey"
      columns: ["gym_id"]
isOneToOne: false
      referencedRelation: "gyms"
      referencedColumns: ["id"]
    }
                  ]
                },"members": {
                  Row: {
                    "access_code": string | null,"archived_at": string | null,"birth_date": string | null,"card_token": string,"created_at": string,"dni": string | null,"email": string | null,"full_name": string,"gym_id": string,"id": string,"joined_at": string,"notes": string | null,"phone": string | null,"plan_id": string | null,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "access_code"?: string | null,"archived_at"?: string | null,"birth_date"?: string | null,"card_token"?: string,"created_at"?: string,"dni"?: string | null,"email"?: string | null,"full_name": string,"gym_id": string,"id"?: string,"joined_at"?: string,"notes"?: string | null,"phone"?: string | null,"plan_id"?: string | null,"user_id"?: string | null
                  }
                  Update: {
                    "access_code"?: string | null,"archived_at"?: string | null,"birth_date"?: string | null,"card_token"?: string,"created_at"?: string,"dni"?: string | null,"email"?: string | null,"full_name"?: string,"gym_id"?: string,"id"?: string,"joined_at"?: string,"notes"?: string | null,"phone"?: string | null,"plan_id"?: string | null,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "members_gym_id_fkey"
      columns: ["gym_id"]
isOneToOne: false
      referencedRelation: "gyms"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "members_plan_id_fkey"
      columns: ["plan_id"]
isOneToOne: false
      referencedRelation: "plans"
      referencedColumns: ["id"]
    }
                  ]
                },"payments": {
                  Row: {
                    "amount": number,"created_at": string,"created_by": string | null,"gym_id": string,"id": string,"member_id": string,"method": Database["public"]['Enums']["payment_method"],"notes": string | null,"paid_at": string,"period_end": string,"period_start": string,"plan_id": string | null,"plan_name": string,"receipt_number": number
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"created_at"?: string,"created_by"?: string | null,"gym_id": string,"id"?: string,"member_id": string,"method": Database["public"]['Enums']["payment_method"],"notes"?: string | null,"paid_at"?: string,"period_end": string,"period_start": string,"plan_id"?: string | null,"plan_name": string,"receipt_number": number
                  }
                  Update: {
                    "amount"?: number,"created_at"?: string,"created_by"?: string | null,"gym_id"?: string,"id"?: string,"member_id"?: string,"method"?: Database["public"]['Enums']["payment_method"],"notes"?: string | null,"paid_at"?: string,"period_end"?: string,"period_start"?: string,"plan_id"?: string | null,"plan_name"?: string,"receipt_number"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "payments_gym_id_fkey"
      columns: ["gym_id"]
isOneToOne: false
      referencedRelation: "gyms"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_member_id_fkey"
      columns: ["member_id"]
isOneToOne: false
      referencedRelation: "member_status"
      referencedColumns: ["member_id"]
    },{
      foreignKeyName: "payments_member_id_fkey"
      columns: ["member_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_plan_id_fkey"
      columns: ["plan_id"]
isOneToOne: false
      referencedRelation: "plans"
      referencedColumns: ["id"]
    }
                  ]
                },"plans": {
                  Row: {
                    "active": boolean,"created_at": string,"duration_days": number,"gym_id": string,"id": string,"name": string,"price": number
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"created_at"?: string,"duration_days"?: number,"gym_id": string,"id"?: string,"name": string,"price": number
                  }
                  Update: {
                    "active"?: boolean,"created_at"?: string,"duration_days"?: number,"gym_id"?: string,"id"?: string,"name"?: string,"price"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "plans_gym_id_fkey"
      columns: ["gym_id"]
isOneToOne: false
      referencedRelation: "gyms"
      referencedColumns: ["id"]
    }
                  ]
                },"platform_admins": {
                  Row: {
                    "created_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"full_name": string,"id": string,"phone": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"full_name"?: string,"id": string,"phone"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"full_name"?: string,"id"?: string,"phone"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"push_subscriptions": {
                  Row: {
                    "auth": string,"created_at": string,"endpoint": string,"gym_id": string,"id": string,"p256dh": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "auth": string,"created_at"?: string,"endpoint": string,"gym_id": string,"id"?: string,"p256dh": string,"user_id"?: string
                  }
                  Update: {
                    "auth"?: string,"created_at"?: string,"endpoint"?: string,"gym_id"?: string,"id"?: string,"p256dh"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "push_subscriptions_gym_id_fkey"
      columns: ["gym_id"]
isOneToOne: false
      referencedRelation: "gyms"
      referencedColumns: ["id"]
    }
                  ]
                },"routine_assignments": {
                  Row: {
                    "assigned_at": string,"assigned_by": string | null,"gym_id": string,"id": string,"member_id": string,"routine_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assigned_at"?: string,"assigned_by"?: string | null,"gym_id": string,"id"?: string,"member_id": string,"routine_id": string
                  }
                  Update: {
                    "assigned_at"?: string,"assigned_by"?: string | null,"gym_id"?: string,"id"?: string,"member_id"?: string,"routine_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "routine_assignments_member_id_gym_id_fkey"
      columns: ["member_id","gym_id"]
isOneToOne: false
      referencedRelation: "member_status"
      referencedColumns: ["member_id","gym_id"]
    },{
      foreignKeyName: "routine_assignments_member_id_gym_id_fkey"
      columns: ["member_id","gym_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id","gym_id"]
    },{
      foreignKeyName: "routine_assignments_routine_id_gym_id_fkey"
      columns: ["routine_id","gym_id"]
isOneToOne: false
      referencedRelation: "routines"
      referencedColumns: ["id","gym_id"]
    }
                  ]
                },"routine_items": {
                  Row: {
                    "day": number,"exercise_id": string | null,"exercise_name": string,"gym_id": string,"id": string,"load": string | null,"notes": string | null,"position": number,"reps": string | null,"rest": string | null,"routine_id": string,"sets": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "day": number,"exercise_id"?: string | null,"exercise_name": string,"gym_id": string,"id"?: string,"load"?: string | null,"notes"?: string | null,"position"?: number,"reps"?: string | null,"rest"?: string | null,"routine_id": string,"sets"?: string | null
                  }
                  Update: {
                    "day"?: number,"exercise_id"?: string | null,"exercise_name"?: string,"gym_id"?: string,"id"?: string,"load"?: string | null,"notes"?: string | null,"position"?: number,"reps"?: string | null,"rest"?: string | null,"routine_id"?: string,"sets"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "routine_items_exercise_id_fkey"
      columns: ["exercise_id"]
isOneToOne: false
      referencedRelation: "exercises"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "routine_items_routine_id_gym_id_fkey"
      columns: ["routine_id","gym_id"]
isOneToOne: false
      referencedRelation: "routines"
      referencedColumns: ["id","gym_id"]
    }
                  ]
                },"routines": {
                  Row: {
                    "archived_at": string | null,"created_at": string,"created_by": string | null,"goal": string | null,"gym_id": string,"id": string,"name": string,"notes": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"goal"?: string | null,"gym_id": string,"id"?: string,"name": string,"notes"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "archived_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"goal"?: string | null,"gym_id"?: string,"id"?: string,"name"?: string,"notes"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "routines_gym_id_fkey"
      columns: ["gym_id"]
isOneToOne: false
      referencedRelation: "gyms"
      referencedColumns: ["id"]
    }
                  ]
                },"workout_logs": {
                  Row: {
                    "created_at": string,"exercise_id": string | null,"exercise_name": string,"gym_id": string,"id": string,"logged_on": string,"member_id": string,"notes": string | null,"reps": number | null,"sets": number | null,"weight": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"exercise_id"?: string | null,"exercise_name": string,"gym_id": string,"id"?: string,"logged_on"?: string,"member_id": string,"notes"?: string | null,"reps"?: number | null,"sets"?: number | null,"weight"?: number | null
                  }
                  Update: {
                    "created_at"?: string,"exercise_id"?: string | null,"exercise_name"?: string,"gym_id"?: string,"id"?: string,"logged_on"?: string,"member_id"?: string,"notes"?: string | null,"reps"?: number | null,"sets"?: number | null,"weight"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "workout_logs_exercise_id_fkey"
      columns: ["exercise_id"]
isOneToOne: false
      referencedRelation: "exercises"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "workout_logs_member_id_gym_id_fkey"
      columns: ["member_id","gym_id"]
isOneToOne: false
      referencedRelation: "member_status"
      referencedColumns: ["member_id","gym_id"]
    },{
      foreignKeyName: "workout_logs_member_id_gym_id_fkey"
      columns: ["member_id","gym_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id","gym_id"]
    }
                  ]
                }
          }
          Views: {
            "member_balance": {
                  Row: {
                    "balance": number | null,"gym_id": string,"member_id": string
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "account_entries_member_id_gym_id_fkey"
      columns: ["member_id","gym_id"]
isOneToOne: false
      referencedRelation: "member_status"
      referencedColumns: ["member_id","gym_id"]
    },{
      foreignKeyName: "account_entries_member_id_gym_id_fkey"
      columns: ["member_id","gym_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id","gym_id"]
    }
                  ]
                },"member_last_checkin": {
                  Row: {
                    "gym_id": string,"last_checkin": string | null,"member_id": string,"visits_30d": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "checkins_member_id_gym_id_fkey"
      columns: ["member_id","gym_id"]
isOneToOne: false
      referencedRelation: "member_status"
      referencedColumns: ["member_id","gym_id"]
    },{
      foreignKeyName: "checkins_member_id_gym_id_fkey"
      columns: ["member_id","gym_id"]
isOneToOne: false
      referencedRelation: "members"
      referencedColumns: ["id","gym_id"]
    }
                  ]
                },"member_status": {
                  Row: {
                    "gym_id": string,"member_id": string,"paid_until": string | null,"status": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "members_gym_id_fkey"
      columns: ["gym_id"]
isOneToOne: false
      referencedRelation: "gyms"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "admin_gyms":
{ Args: Record<PropertyKey, never>; Returns: {
              "active_members": number,"created_at": string,"id": string,"last_payment": string,"members": number,"name": string,"revenue_30d": number,"slug": string,"staff": number,"suspended_at": string
            }[]
                           },
"admin_set_gym_suspended":
{ Args: { "p_gym_id": string,"p_suspended": boolean }; Returns: undefined
                           },
"book_class":
{ Args: { "p_class_id": string,"p_date": string,"p_member_id"?: string }; Returns: {
              "class_date": string,
"class_id": string,
"created_at": string,
"created_by": string | null,
"gym_id": string,
"id": string,
"member_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "class_bookings"
        isOneToOne: true
        isSetofReturn: false
      } },
"checkins_heatmap":
{ Args: { "p_from": string,"p_gym_id": string }; Returns: {
              "dow": number,"hour": number,"total": number
            }[]
                           },
"class_occupancy":
{ Args: { "p_from": string,"p_gym_id": string,"p_to": string }; Returns: {
              "booked": number,"class_date": string,"class_id": string
            }[]
                           },
"create_gym":
{ Args: { "p_name": string,"p_slug": string }; Returns: {
              "brand_color": string,
"created_at": string,
"id": string,
"kiosk_token": string,
"logo_url": string | null,
"name": string,
"slug": string,
"suspended_at": string | null,
"whatsapp_phone": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "gyms"
        isOneToOne: true
        isSetofReturn: false
      } },
"gym_branding":
{ Args: { "p_slug": string }; Returns: {
              "brand_color": string,"id": string,"logo_url": string,"name": string,"slug": string
            }[]
                           },
"has_gym_role":
{ Args: { "p_gym_id": string,"p_roles": (Database["public"]['Enums']["gym_role"])[] }; Returns: boolean
                           },
"is_gym_user":
{ Args: { "p_gym_id": string }; Returns: boolean
                           },
"is_platform_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"kiosk_check_in":
{ Args: { "p_code": string,"p_token": string }; Returns: {
              "first_name": string,"paid_until": string,"repeated": boolean,"status": string
            }[]
                           },
"kiosk_info":
{ Args: { "p_token": string }; Returns: {
              "brand_color": string,"gym_name": string,"logo_url": string
            }[]
                           },
"register_payment":
{ Args: { "p_amount": number,"p_member_id": string,"p_method": Database["public"]['Enums']["payment_method"],"p_notes"?: string,"p_paid_at"?: string,"p_plan_id": string }; Returns: {
              "amount": number,
"created_at": string,
"created_by": string | null,
"gym_id": string,
"id": string,
"member_id": string,
"method": Database["public"]['Enums']["payment_method"],
"notes": string | null,
"paid_at": string,
"period_end": string,
"period_start": string,
"plan_id": string | null,
"plan_name": string,
"receipt_number": number
            }
                          SetofOptions: {
        from: "*"
        to: "payments"
        isOneToOne: true
        isSetofReturn: false
      } },
"revenue_by_month":
{ Args: { "p_from": string,"p_gym_id": string }; Returns: {
              "method": Database["public"]['Enums']["payment_method"],"month": string,"payments": number,"total": number
            }[]
                           },
"verify_card":
{ Args: { "p_token": string }; Returns: {
              "brand_color": string,"first_name": string,"gym_name": string,"paid_until": string,"valid": boolean
            }[]
                           }
          }
          Enums: {
            "account_entry_kind": "charge"|"discount"|"payment","gym_role": "owner"|"trainer"|"member"|"reception","payment_method": "cash"|"transfer"|"mercadopago"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "account_entry_kind": ["charge", "discount", "payment"],"gym_role": ["owner", "trainer", "member", "reception"],"payment_method": ["cash", "transfer", "mercadopago"]
          }
        }
} as const

export type GymRole = Database["public"]["Enums"]["gym_role"]
export type PaymentMethod = Database["public"]["Enums"]["payment_method"]
export type AccountEntryKind = Database["public"]["Enums"]["account_entry_kind"]
