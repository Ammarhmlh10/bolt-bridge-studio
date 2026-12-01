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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      campaign_recipients: {
        Row: {
          campaign_id: string
          created_at: string
          error_message: string | null
          id: string
          sent_at: string | null
          status: string
          subscriber_email: string
          subscriber_name: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          error_message?: string | null
          id?: string
          sent_at?: string | null
          status?: string
          subscriber_email: string
          subscriber_name?: string | null
        }
        Update: {
          campaign_id?: string
          created_at?: string
          error_message?: string | null
          id?: string
          sent_at?: string | null
          status?: string
          subscriber_email?: string
          subscriber_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaign_recipients_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          connection_id: string | null
          created_at: string
          failed_count: number
          id: string
          name: string
          sent_count: number
          status: string
          template_id: string | null
          total_recipients: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          connection_id?: string | null
          created_at?: string
          failed_count?: number
          id?: string
          name: string
          sent_count?: number
          status?: string
          template_id?: string | null
          total_recipients?: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          connection_id?: string | null
          created_at?: string
          failed_count?: number
          id?: string
          name?: string
          sent_count?: number
          status?: string
          template_id?: string | null
          total_recipients?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "gateway_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaigns_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "message_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          contact: string
          created_at: string
          id: string
          message: string
          name: string
        }
        ComputedFields: never
        Insert: {
          contact: string
          created_at?: string
          id?: string
          message: string
          name: string
        }
        Update: {
          contact?: string
          created_at?: string
          id?: string
          message?: string
          name?: string
        }
        Relationships: []
      }
      gateway_connection_secrets: {
        Row: {
          api_key: string
          connection_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          api_key: string
          connection_id: string
          updated_at?: string
        }
        Update: {
          api_key?: string
          connection_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gateway_connection_secrets_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: true
            referencedRelation: "gateway_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      gateway_connections: {
        Row: {
          api_key: string | null
          created_at: string
          endpoint_url: string
          id: string
          sender_name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          api_key?: string | null
          created_at?: string
          endpoint_url: string
          id?: string
          sender_name: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          api_key?: string | null
          created_at?: string
          endpoint_url?: string
          id?: string
          sender_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      gateway_settings: {
        Row: {
          batch_size: number
          id: string
          max_retries: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          batch_size?: number
          id?: string
          max_retries?: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          batch_size?: number
          id?: string
          max_retries?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      legacy_user_map: {
        Row: {
          created_at: string
          email: string
          legacy_user_id: string
          linked_at: string | null
          new_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          legacy_user_id: string
          linked_at?: string | null
          new_user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          legacy_user_id?: string
          linked_at?: string | null
          new_user_id?: string | null
        }
        Relationships: []
      }
      message_batches: {
        Row: {
          created_at: string
          failed_count: number
          id: string
          ready_count: number
          sent_count: number
          skipped_count: number
          source_name: string
          source_type: string
          status: string
          template_id: string | null
          template_title: string
          total_count: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          failed_count?: number
          id?: string
          ready_count?: number
          sent_count?: number
          skipped_count?: number
          source_name?: string
          source_type: string
          status?: string
          template_id?: string | null
          template_title?: string
          total_count?: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          failed_count?: number
          id?: string
          ready_count?: number
          sent_count?: number
          skipped_count?: number
          source_name?: string
          source_type?: string
          status?: string
          template_id?: string | null
          template_title?: string
          total_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_batches_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "message_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      message_templates: {
        Row: {
          body: string
          created_at: string
          id: string
          is_default: boolean
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_default?: boolean
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_default?: boolean
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      prepared_messages: {
        Row: {
          batch_id: string
          body: string
          created_at: string
          email: string | null
          error: string | null
          id: string
          phone: string | null
          position: number
          recipient_name: string
          sent_at: string | null
          status: string
          updated_at: string
          user_id: string
          variables: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          body: string
          created_at?: string
          email?: string | null
          error?: string | null
          id?: string
          phone?: string | null
          position: number
          recipient_name?: string
          sent_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          variables?: NonNullable<Json>
        }
        Update: {
          batch_id?: string
          body?: string
          created_at?: string
          email?: string | null
          error?: string | null
          id?: string
          phone?: string | null
          position?: number
          recipient_name?: string
          sent_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          variables?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "prepared_messages_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "message_batches"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
