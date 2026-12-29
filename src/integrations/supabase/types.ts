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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      ai_advice: {
        Row: {
          answer: string | null
          approved_at: string | null
          city: string
          country_code: string
          created_at: string
          evidence: Json | null
          expert_expertise: string | null
          expert_linkedin: string | null
          expert_name: string | null
          final_answer: string | null
          id: string
          language: string
          money_report: Json | null
          owner_key: string
          priority: boolean
          question: string
          reported: boolean
          review_kind: string | null
          search_phrase: string | null
          status: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          approved_at?: string | null
          city: string
          country_code?: string
          created_at?: string
          evidence?: Json | null
          expert_expertise?: string | null
          expert_linkedin?: string | null
          expert_name?: string | null
          final_answer?: string | null
          id?: string
          language: string
          money_report?: Json | null
          owner_key: string
          priority?: boolean
          question: string
          reported?: boolean
          review_kind?: string | null
          search_phrase?: string | null
          status?: string
          topic?: string
        }
        Update: {
          answer?: string | null
          approved_at?: string | null
          city?: string
          country_code?: string
          created_at?: string
          evidence?: Json | null
          expert_expertise?: string | null
          expert_linkedin?: string | null
          expert_name?: string | null
          final_answer?: string | null
          id?: string
          language?: string
          money_report?: Json | null
          owner_key?: string
          priority?: boolean
          question?: string
          reported?: boolean
          review_kind?: string | null
          search_phrase?: string | null
          status?: string
          topic?: string
        }
        Relationships: []
      }
      answer_feedback: {
        Row: {
          answer_id: string
          created_at: string
          id: string
          kind: string
          owner_key: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          answer_id: string
          created_at?: string
          id?: string
          kind: string
          owner_key: string
          reason?: string | null
        }
        Update: {
          answer_id?: string
          created_at?: string
          id?: string
          kind?: string
          owner_key?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "answer_feedback_answer_id_fkey"
            columns: ["answer_id"]
            isOneToOne: false
            referencedRelation: "ai_advice"
            referencedColumns: ["id"]
          },
        ]
      }
      cities: {
        Row: {
          country_id: string
          id: string
          label_key: string
          status: string
        }
        ComputedFields: never
        Insert: {
          country_id: string
          id: string
          label_key: string
          status?: string
        }
        Update: {
          country_id?: string
          id?: string
          label_key?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "cities_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      cook_preferences: {
        Row: {
          consented_at: string | null
          first_opened_at: string | null
          first_order_at: string | null
          owner_key: string
          voice_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          consented_at?: string | null
          first_opened_at?: string | null
          first_order_at?: string | null
          owner_key: string
          voice_enabled?: boolean
        }
        Update: {
          consented_at?: string | null
          first_opened_at?: string | null
          first_order_at?: string | null
          owner_key?: string
          voice_enabled?: boolean
        }
        Relationships: []
      }
      countries: {
        Row: {
          currency_id: string
          english_name: string
          flag: string
          id: string
          label_key: string
          native_name: string
          region_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          currency_id: string
          english_name: string
          flag: string
          id: string
          label_key: string
          native_name: string
          region_id: string
          status?: string
        }
        Update: {
          currency_id?: string
          english_name?: string
          flag?: string
          id?: string
          label_key?: string
          native_name?: string
          region_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "countries_currency_id_fkey"
            columns: ["currency_id"]
            isOneToOne: false
            referencedRelation: "currencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "countries_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      country_languages: {
        Row: {
          country_id: string
          language_id: string
          sort_order: number
          status: string
        }
        ComputedFields: never
        Insert: {
          country_id: string
          language_id: string
          sort_order?: number
          status?: string
        }
        Update: {
          country_id?: string
          language_id?: string
          sort_order?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_languages_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "country_languages_language_id_fkey"
            columns: ["language_id"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["id"]
          },
        ]
      }
      currencies: {
        Row: {
          id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          id: string
          status?: string
        }
        Update: {
          id?: string
          status?: string
        }
        Relationships: []
      }
      delivery_fees: {
        Row: {
          app_name: string
          city: string
          commission_high: number | null
          commission_low: number | null
          country_code: string
          currency: string
          delivery_paid_by: string
          demo_rate: number
          gst_on_commission_pct: number
          id: string
          is_public: boolean
          last_checked: string
          payment_fee_pct: number
          source_url: string
          tds_pct: number
        }
        ComputedFields: never
        Insert: {
          app_name: string
          city: string
          commission_high?: number | null
          commission_low?: number | null
          country_code: string
          currency: string
          delivery_paid_by?: string
          demo_rate: number
          gst_on_commission_pct?: number
          id?: string
          is_public?: boolean
          last_checked: string
          payment_fee_pct?: number
          source_url: string
          tds_pct?: number
        }
        Update: {
          app_name?: string
          city?: string
          commission_high?: number | null
          commission_low?: number | null
          country_code?: string
          currency?: string
          delivery_paid_by?: string
          demo_rate?: number
          gst_on_commission_pct?: number
          id?: string
          is_public?: boolean
          last_checked?: string
          payment_fee_pct?: number
          source_url?: string
          tds_pct?: number
        }
        Relationships: []
      }
      device_choices: {
        Row: {
          city_id: string
          coach_answers: NonNullable<Json>
          country_id: string
          language_id: string
          owner_key: string
          region_id: string
        }
        ComputedFields: never
        Insert: {
          city_id: string
          coach_answers?: NonNullable<Json>
          country_id: string
          language_id: string
          owner_key: string
          region_id: string
        }
        Update: {
          city_id?: string
          coach_answers?: NonNullable<Json>
          country_id?: string
          language_id?: string
          owner_key?: string
          region_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "device_choices_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "device_choices_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "device_choices_language_id_fkey"
            columns: ["language_id"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "device_choices_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      dish_photos: {
        Row: {
          created_at: string
          id: string
          owner_key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          owner_key: string
        }
        Update: {
          created_at?: string
          id?: string
          owner_key?: string
        }
        Relationships: []
      }
      expert_audit: {
        Row: {
          action: string
          after_answers: Json | null
          before_answers: Json | null
          country_code: string | null
          created_at: string
          expert_id: string
          id: string
          topic: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          after_answers?: Json | null
          before_answers?: Json | null
          country_code?: string | null
          created_at?: string
          expert_id: string
          id?: string
          topic?: string | null
        }
        Update: {
          action?: string
          after_answers?: Json | null
          before_answers?: Json | null
          country_code?: string | null
          created_at?: string
          expert_id?: string
          id?: string
          topic?: string | null
        }
        Relationships: []
      }
      experts: {
        Row: {
          conduct_accepted_at: string | null
          created_at: string | null
          display_name: string
          expertise: string
          linkedin_url: string
          location: string
          status: string
          user_id: string
          years: number
        }
        ComputedFields: never
        Insert: {
          conduct_accepted_at?: string | null
          created_at?: string | null
          display_name: string
          expertise: string
          linkedin_url: string
          location: string
          status?: string
          user_id: string
          years: number
        }
        Update: {
          conduct_accepted_at?: string | null
          created_at?: string | null
          display_name?: string
          expertise?: string
          linkedin_url?: string
          location?: string
          status?: string
          user_id?: string
          years?: number
        }
        Relationships: []
      }
      funding_schemes: {
        Row: {
          country_code: string
          id: string
          last_checked: string
          name: NonNullable<Json>
          official_url: string
          sort_order: number
          who_for: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          country_code: string
          id: string
          last_checked: string
          name: NonNullable<Json>
          official_url: string
          sort_order?: number
          who_for: NonNullable<Json>
        }
        Update: {
          country_code?: string
          id?: string
          last_checked?: string
          name?: NonNullable<Json>
          official_url?: string
          sort_order?: number
          who_for?: NonNullable<Json>
        }
        Relationships: []
      }
      help_contacts: {
        Row: {
          country_id: string
          email: string | null
          help_key: string
          id: string
          last_checked: string
          organisation: string
          phone: string | null
          source_url: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          country_id: string
          email?: string | null
          help_key: string
          id: string
          last_checked?: string
          organisation: string
          phone?: string | null
          source_url: string
          website?: string | null
        }
        Update: {
          country_id?: string
          email?: string | null
          help_key?: string
          id?: string
          last_checked?: string
          organisation?: string
          phone?: string | null
          source_url?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "help_contacts_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      kitchens: {
        Row: {
          city: string
          created_at: string
          dishes: NonNullable<Json>
          id: string
          name: string
          owner_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string
          created_at?: string
          dishes?: NonNullable<Json>
          id?: string
          name: string
          owner_key: string
          updated_at?: string
        }
        Update: {
          city?: string
          created_at?: string
          dishes?: NonNullable<Json>
          id?: string
          name?: string
          owner_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      languages: {
        Row: {
          direction: string
          english_name: string
          id: string
          native_name: string
          speech_locale: string
          status: string
        }
        ComputedFields: never
        Insert: {
          direction: string
          english_name: string
          id: string
          native_name: string
          speech_locale: string
          status?: string
        }
        Update: {
          direction?: string
          english_name?: string
          id?: string
          native_name?: string
          speech_locale?: string
          status?: string
        }
        Relationships: []
      }
      linkedin_keywords: {
        Row: {
          city: string
          country_code: string
          id: string
          keywords: string
          labels: NonNullable<Json>
          topic: string
        }
        ComputedFields: never
        Insert: {
          city: string
          country_code: string
          id?: string
          keywords: string
          labels: NonNullable<Json>
          topic: string
        }
        Update: {
          city?: string
          country_code?: string
          id?: string
          keywords?: string
          labels?: NonNullable<Json>
          topic?: string
        }
        Relationships: []
      }
      listing_steps: {
        Row: {
          app_name: string
          country_code: string
          id: string
          last_checked: string
          source_url: string
          step_number: number
          text_key: string
        }
        ComputedFields: never
        Insert: {
          app_name: string
          country_code: string
          id?: string
          last_checked?: string
          source_url: string
          step_number: number
          text_key: string
        }
        Update: {
          app_name?: string
          country_code?: string
          id?: string
          last_checked?: string
          source_url?: string
          step_number?: number
          text_key?: string
        }
        Relationships: []
      }
      paper_completions: {
        Row: {
          done: boolean
          owner_key: string
          requirement_id: string
        }
        ComputedFields: never
        Insert: {
          done?: boolean
          owner_key: string
          requirement_id: string
        }
        Update: {
          done?: boolean
          owner_key?: string
          requirement_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "paper_completions_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "paper_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      paper_requirements: {
        Row: {
          city_id: string
          explanation_key: string
          id: string
          sort_order: number
          source_url: string
          title_key: string
        }
        ComputedFields: never
        Insert: {
          city_id: string
          explanation_key: string
          id: string
          sort_order?: number
          source_url: string
          title_key: string
        }
        Update: {
          city_id?: string
          explanation_key?: string
          id?: string
          sort_order?: number
          source_url?: string
          title_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "paper_requirements_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      regions: {
        Row: {
          id: string
          label_key: string
          status: string
        }
        ComputedFields: never
        Insert: {
          id: string
          label_key: string
          status?: string
        }
        Update: {
          id?: string
          label_key?: string
          status?: string
        }
        Relationships: []
      }
      season_events: {
        Row: {
          added_by: string
          country_code: string
          dishes: NonNullable<Json>
          ends_on: string
          id: string
          kind: string
          name: NonNullable<Json>
          starts_on: string
          tip: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          added_by: string
          country_code: string
          dishes: NonNullable<Json>
          ends_on: string
          id: string
          kind: string
          name: NonNullable<Json>
          starts_on: string
          tip: NonNullable<Json>
        }
        Update: {
          added_by?: string
          country_code?: string
          dishes?: NonNullable<Json>
          ends_on?: string
          id?: string
          kind?: string
          name?: NonNullable<Json>
          starts_on?: string
          tip?: NonNullable<Json>
        }
        Relationships: []
      }
      topic_reviews: {
        Row: {
          country_code: string
          created_at: string
          expert_id: string
          expert_name: string
          expertise: string
          final_answers: NonNullable<Json>
          id: string
          kind: string
          linkedin_url: string
          recommended_date: string | null
          recommended_url: string | null
          topic: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          expert_id: string
          expert_name: string
          expertise: string
          final_answers: NonNullable<Json>
          id?: string
          kind: string
          linkedin_url: string
          recommended_date?: string | null
          recommended_url?: string | null
          topic: string
        }
        Update: {
          country_code?: string
          created_at?: string
          expert_id?: string
          expert_name?: string
          expertise?: string
          final_answers?: NonNullable<Json>
          id?: string
          kind?: string
          linkedin_url?: string
          recommended_date?: string | null
          recommended_url?: string | null
          topic?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role: string
          user_id: string
        }
        Update: {
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      video_cache: {
        Row: {
          cached_at: string
          country_code: string
          phrase: string
          videos: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cached_at?: string
          country_code: string
          phrase: string
          videos: NonNullable<Json>
        }
        Update: {
          cached_at?: string
          country_code?: string
          phrase?: string
          videos?: NonNullable<Json>
        }
        Relationships: []
      }
      video_search_phrases: {
        Row: {
          app: string
          attempt: number
          country_code: string
          language: string
          phrase: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          app: string
          attempt?: number
          country_code?: string
          language: string
          phrase: string
          topic: string
        }
        Update: {
          app?: string
          attempt?: number
          country_code?: string
          language?: string
          phrase?: string
          topic?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_expert_review: {
        Args: {
          p_answers: Json
          p_country: string
          p_date: string
          p_expert: string
          p_kind: string
          p_topic: string
          p_url: string
        }
        Returns: undefined
      }
      cook_progress_impact: { Args: Record<PropertyKey, never>; Returns: Json }
      delete_cook_data: { Args: { p_owner: string }; Returns: undefined }
      expert_group_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          cooks: number
          country_code: string
          questions: number
          topic: string
        }[]
      }
      expert_impact: { Args: Record<PropertyKey, never>; Returns: Json }
      priority_expert_groups: {
        Args: Record<PropertyKey, never>
        Returns: {
          cooks: number
          country_code: string
          priority: boolean
          questions: number
          reported: boolean
          topic: string
        }[]
      }
      review_fairness: {
        Args: Record<PropertyKey, never>
        Returns: {
          as_is: number
          country_code: string
          edited: number
          language: string
          reports: number
        }[]
      }
      save_cook_feedback: {
        Args: {
          p_answer: string
          p_kind: string
          p_owner: string
          p_reason: string
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
