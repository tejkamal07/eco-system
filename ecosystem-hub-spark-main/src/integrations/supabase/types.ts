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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string
          details: Json | null
          id: string
          target_id: string | null
          target_type: string | null
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: []
      }
      broadcast_notifications: {
        Row: {
          audience: string
          created_at: string
          id: string
          message: string
          recipient_count: number | null
          sent_by: string
          title: string
        }
        Insert: {
          audience?: string
          created_at?: string
          id?: string
          message: string
          recipient_count?: number | null
          sent_by: string
          title: string
        }
        Update: {
          audience?: string
          created_at?: string
          id?: string
          message?: string
          recipient_count?: number | null
          sent_by?: string
          title?: string
        }
        Relationships: []
      }
      content_reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          item_id: string
          item_type: string
          reason: string
          reporter_user_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          item_id: string
          item_type: string
          reason?: string
          reporter_user_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          item_id?: string
          item_type?: string
          reason?: string
          reporter_user_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: []
      }
      conversations: {
        Row: {
          archived: boolean | null
          created_at: string
          id: string
          last_message_at: string
          message_type: string | null
          participant_user_id: string
          startup_id: string
          subject: string | null
        }
        Insert: {
          archived?: boolean | null
          created_at?: string
          id?: string
          last_message_at?: string
          message_type?: string | null
          participant_user_id: string
          startup_id: string
          subject?: string | null
        }
        Update: {
          archived?: boolean | null
          created_at?: string
          id?: string
          last_message_at?: string
          message_type?: string | null
          participant_user_id?: string
          startup_id?: string
          subject?: string | null
        }
        Relationships: []
      }
      creator_content: {
        Row: {
          category_tags: string[] | null
          content_body: string | null
          content_type: string | null
          cover_image_url: string | null
          created_at: string
          creator_id: string
          flag_reason: string | null
          id: string
          is_flagged: boolean
          is_premium: boolean | null
          keyword_tags: string[] | null
          likes_count: number | null
          reading_time: number | null
          resource_file_url: string | null
          saves_count: number | null
          status: string | null
          subtitle: string | null
          title: string
          updated_at: string
          user_id: string
          views_count: number | null
          visibility_type: string | null
        }
        Insert: {
          category_tags?: string[] | null
          content_body?: string | null
          content_type?: string | null
          cover_image_url?: string | null
          created_at?: string
          creator_id: string
          flag_reason?: string | null
          id?: string
          is_flagged?: boolean
          is_premium?: boolean | null
          keyword_tags?: string[] | null
          likes_count?: number | null
          reading_time?: number | null
          resource_file_url?: string | null
          saves_count?: number | null
          status?: string | null
          subtitle?: string | null
          title?: string
          updated_at?: string
          user_id: string
          views_count?: number | null
          visibility_type?: string | null
        }
        Update: {
          category_tags?: string[] | null
          content_body?: string | null
          content_type?: string | null
          cover_image_url?: string | null
          created_at?: string
          creator_id?: string
          flag_reason?: string | null
          id?: string
          is_flagged?: boolean
          is_premium?: boolean | null
          keyword_tags?: string[] | null
          likes_count?: number | null
          reading_time?: number | null
          resource_file_url?: string | null
          saves_count?: number | null
          status?: string | null
          subtitle?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          views_count?: number | null
          visibility_type?: string | null
        }
        Relationships: []
      }
      creator_followers: {
        Row: {
          created_at: string
          creator_id: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          creator_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          creator_id?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      creator_profiles: {
        Row: {
          allow_direct_contact: boolean | null
          availability_note: string | null
          collaboration_available: boolean | null
          company: string | null
          consulting_available: boolean | null
          content_types: string[] | null
          cover_image_url: string | null
          created_at: string
          current_role: string | null
          experience_years: string | null
          expertise_categories: string[] | null
          full_name: string | null
          github_url: string | null
          headline: string | null
          hourly_rate: string | null
          id: string
          industries_of_interest: string[] | null
          interested_in_monetization: boolean | null
          languages: string[] | null
          linkedin_link: string | null
          location: string | null
          mentorship_available: boolean | null
          portfolio_link: string | null
          profile_completion_percentage: number | null
          profile_image_url: string | null
          short_bio: string | null
          show_follower_count: boolean | null
          show_profile_publicly: boolean | null
          speaking_available: boolean | null
          twitter_url: string | null
          updated_at: string
          user_id: string
          website_url: string | null
        }
        Insert: {
          allow_direct_contact?: boolean | null
          availability_note?: string | null
          collaboration_available?: boolean | null
          company?: string | null
          consulting_available?: boolean | null
          content_types?: string[] | null
          cover_image_url?: string | null
          created_at?: string
          current_role?: string | null
          experience_years?: string | null
          expertise_categories?: string[] | null
          full_name?: string | null
          github_url?: string | null
          headline?: string | null
          hourly_rate?: string | null
          id?: string
          industries_of_interest?: string[] | null
          interested_in_monetization?: boolean | null
          languages?: string[] | null
          linkedin_link?: string | null
          location?: string | null
          mentorship_available?: boolean | null
          portfolio_link?: string | null
          profile_completion_percentage?: number | null
          profile_image_url?: string | null
          short_bio?: string | null
          show_follower_count?: boolean | null
          show_profile_publicly?: boolean | null
          speaking_available?: boolean | null
          twitter_url?: string | null
          updated_at?: string
          user_id: string
          website_url?: string | null
        }
        Update: {
          allow_direct_contact?: boolean | null
          availability_note?: string | null
          collaboration_available?: boolean | null
          company?: string | null
          consulting_available?: boolean | null
          content_types?: string[] | null
          cover_image_url?: string | null
          created_at?: string
          current_role?: string | null
          experience_years?: string | null
          expertise_categories?: string[] | null
          full_name?: string | null
          github_url?: string | null
          headline?: string | null
          hourly_rate?: string | null
          id?: string
          industries_of_interest?: string[] | null
          interested_in_monetization?: boolean | null
          languages?: string[] | null
          linkedin_link?: string | null
          location?: string | null
          mentorship_available?: boolean | null
          portfolio_link?: string | null
          profile_completion_percentage?: number | null
          profile_image_url?: string | null
          short_bio?: string | null
          show_follower_count?: boolean | null
          show_profile_publicly?: boolean | null
          speaking_available?: boolean | null
          twitter_url?: string | null
          updated_at?: string
          user_id?: string
          website_url?: string | null
        }
        Relationships: []
      }
      discount_coupons: {
        Row: {
          code: string
          created_at: string
          created_by: string | null
          discount_percent: number
          expires_at: string | null
          id: string
          is_active: boolean
          updated_at: string
          usage_limit: number | null
          used_count: number
        }
        Insert: {
          code: string
          created_at?: string
          created_by?: string | null
          discount_percent?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          updated_at?: string
          usage_limit?: number | null
          used_count?: number
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string | null
          discount_percent?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          updated_at?: string
          usage_limit?: number | null
          used_count?: number
        }
        Relationships: []
      }
      event_registrations: {
        Row: {
          attendance_mode: string | null
          email: string | null
          event_id: string
          id: string
          name: string | null
          registered_at: string
          user_id: string
        }
        Insert: {
          attendance_mode?: string | null
          email?: string | null
          event_id: string
          id?: string
          name?: string | null
          registered_at?: string
          user_id: string
        }
        Update: {
          attendance_mode?: string | null
          email?: string | null
          event_id?: string
          id?: string
          name?: string | null
          registered_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "startup_events"
            referencedColumns: ["id"]
          },
        ]
      }
      job_applicants: {
        Row: {
          applied_at: string
          experience_level: string | null
          id: string
          name: string | null
          portfolio_url: string | null
          resume_url: string | null
          role_id: string
          skills: string[] | null
          status: string | null
          user_id: string
        }
        Insert: {
          applied_at?: string
          experience_level?: string | null
          id?: string
          name?: string | null
          portfolio_url?: string | null
          resume_url?: string | null
          role_id: string
          skills?: string[] | null
          status?: string | null
          user_id: string
        }
        Update: {
          applied_at?: string
          experience_level?: string | null
          id?: string
          name?: string | null
          portfolio_url?: string | null
          resume_url?: string | null
          role_id?: string
          skills?: string[] | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_applicants_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "startup_job_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachment_url: string | null
          conversation_id: string
          created_at: string
          id: string
          message_text: string
          read_status: boolean | null
          sender_user_id: string
        }
        Insert: {
          attachment_url?: string | null
          conversation_id: string
          created_at?: string
          id?: string
          message_text?: string
          read_status?: boolean | null
          sender_user_id: string
        }
        Update: {
          attachment_url?: string | null
          conversation_id?: string
          created_at?: string
          id?: string
          message_text?: string
          read_status?: boolean | null
          sender_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          description: string
          id: string
          is_read: boolean
          redirect_url: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          is_read?: boolean
          redirect_url?: string | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_read?: boolean
          redirect_url?: string | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: []
      }
      platform_categories: {
        Row: {
          category_group: Database["public"]["Enums"]["category_group"]
          category_name: string
          created_at: string
          description: string | null
          id: string
          parent_category_id: string | null
          status: Database["public"]["Enums"]["category_status"]
          updated_at: string
        }
        Insert: {
          category_group: Database["public"]["Enums"]["category_group"]
          category_name: string
          created_at?: string
          description?: string | null
          id?: string
          parent_category_id?: string | null
          status?: Database["public"]["Enums"]["category_status"]
          updated_at?: string
        }
        Update: {
          category_group?: Database["public"]["Enums"]["category_group"]
          category_name?: string
          created_at?: string
          description?: string | null
          id?: string
          parent_category_id?: string | null
          status?: Database["public"]["Enums"]["category_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "platform_categories_parent_category_id_fkey"
            columns: ["parent_category_id"]
            isOneToOne: false
            referencedRelation: "platform_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      post_likes: {
        Row: {
          created_at: string
          id: string
          item_id: string
          item_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          item_type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          item_type?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          country: string | null
          cover_image_url: string | null
          created_at: string
          full_name: string | null
          github_url: string | null
          headline: string | null
          id: string
          interests: string[] | null
          linkedin_url: string | null
          onboarding_completed: boolean
          portfolio_url: string | null
          purpose: string | null
          role: Database["public"]["Enums"]["app_role"]
          skills: string[] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          country?: string | null
          cover_image_url?: string | null
          created_at?: string
          full_name?: string | null
          github_url?: string | null
          headline?: string | null
          id?: string
          interests?: string[] | null
          linkedin_url?: string | null
          onboarding_completed?: boolean
          portfolio_url?: string | null
          purpose?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          skills?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          country?: string | null
          cover_image_url?: string | null
          created_at?: string
          full_name?: string | null
          github_url?: string | null
          headline?: string | null
          id?: string
          interests?: string[] | null
          linkedin_url?: string | null
          onboarding_completed?: boolean
          portfolio_url?: string | null
          purpose?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          skills?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      project_applicants: {
        Row: {
          applied_at: string
          id: string
          message_text: string | null
          name: string | null
          portfolio_url: string | null
          project_id: string
          resume_url: string | null
          skills: string[] | null
          status: string | null
          user_id: string
        }
        Insert: {
          applied_at?: string
          id?: string
          message_text?: string | null
          name?: string | null
          portfolio_url?: string | null
          project_id: string
          resume_url?: string | null
          skills?: string[] | null
          status?: string | null
          user_id: string
        }
        Update: {
          applied_at?: string
          id?: string
          message_text?: string | null
          name?: string | null
          portfolio_url?: string | null
          project_id?: string
          resume_url?: string | null
          skills?: string[] | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_applicants_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "startup_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_items: {
        Row: {
          id: string
          item_id: string
          item_type: string
          saved_at: string
          user_id: string
        }
        Insert: {
          id?: string
          item_id: string
          item_type: string
          saved_at?: string
          user_id: string
        }
        Update: {
          id?: string
          item_id?: string
          item_type?: string
          saved_at?: string
          user_id?: string
        }
        Relationships: []
      }
      security_events: {
        Row: {
          country: string | null
          created_at: string
          details: Json | null
          event_type: string
          id: string
          ip_address: string | null
          risk_level: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          country?: string | null
          created_at?: string
          details?: Json | null
          event_type: string
          id?: string
          ip_address?: string | null
          risk_level?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          country?: string | null
          created_at?: string
          details?: Json | null
          event_type?: string
          id?: string
          ip_address?: string | null
          risk_level?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      startup_events: {
        Row: {
          banner_url: string | null
          capacity: number | null
          category_tags: string[] | null
          created_at: string
          description: string | null
          end_datetime: string | null
          event_type: string | null
          id: string
          location: string | null
          mode: string | null
          registration_deadline: string | null
          start_datetime: string | null
          startup_id: string
          status: string | null
          title: string
          updated_at: string
          user_id: string
          waitlist_enabled: boolean | null
        }
        Insert: {
          banner_url?: string | null
          capacity?: number | null
          category_tags?: string[] | null
          created_at?: string
          description?: string | null
          end_datetime?: string | null
          event_type?: string | null
          id?: string
          location?: string | null
          mode?: string | null
          registration_deadline?: string | null
          start_datetime?: string | null
          startup_id: string
          status?: string | null
          title?: string
          updated_at?: string
          user_id: string
          waitlist_enabled?: boolean | null
        }
        Update: {
          banner_url?: string | null
          capacity?: number | null
          category_tags?: string[] | null
          created_at?: string
          description?: string | null
          end_datetime?: string | null
          event_type?: string | null
          id?: string
          location?: string | null
          mode?: string | null
          registration_deadline?: string | null
          start_datetime?: string | null
          startup_id?: string
          status?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          waitlist_enabled?: boolean | null
        }
        Relationships: []
      }
      startup_followers: {
        Row: {
          created_at: string
          id: string
          startup_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          startup_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          startup_id?: string
          user_id?: string
        }
        Relationships: []
      }
      startup_founders: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          linkedin_url: string | null
          name: string
          role: string | null
          startup_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          linkedin_url?: string | null
          name?: string
          role?: string | null
          startup_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          linkedin_url?: string | null
          name?: string
          role?: string | null
          startup_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      startup_job_roles: {
        Row: {
          application_deadline: string | null
          application_method: string | null
          banner_url: string | null
          created_at: string
          culture_description: string | null
          description: string | null
          experience_level: string | null
          external_link: string | null
          id: string
          location: string | null
          positions_available: number | null
          role_type: string | null
          salary_range: string | null
          skills_required: string[] | null
          startup_id: string
          status: string | null
          title: string
          updated_at: string
          user_id: string
          work_mode: string | null
        }
        Insert: {
          application_deadline?: string | null
          application_method?: string | null
          banner_url?: string | null
          created_at?: string
          culture_description?: string | null
          description?: string | null
          experience_level?: string | null
          external_link?: string | null
          id?: string
          location?: string | null
          positions_available?: number | null
          role_type?: string | null
          salary_range?: string | null
          skills_required?: string[] | null
          startup_id: string
          status?: string | null
          title?: string
          updated_at?: string
          user_id: string
          work_mode?: string | null
        }
        Update: {
          application_deadline?: string | null
          application_method?: string | null
          banner_url?: string | null
          created_at?: string
          culture_description?: string | null
          description?: string | null
          experience_level?: string | null
          external_link?: string | null
          id?: string
          location?: string | null
          positions_available?: number | null
          role_type?: string | null
          salary_range?: string | null
          skills_required?: string[] | null
          startup_id?: string
          status?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          work_mode?: string | null
        }
        Relationships: []
      }
      startup_media: {
        Row: {
          created_at: string
          file_url: string
          id: string
          media_type: string | null
          startup_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          file_url: string
          id?: string
          media_type?: string | null
          startup_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          file_url?: string
          id?: string
          media_type?: string | null
          startup_id?: string
          user_id?: string
        }
        Relationships: []
      }
      startup_posts: {
        Row: {
          created_at: string
          description: string | null
          external_link_url: string | null
          flag_reason: string | null
          id: string
          is_flagged: boolean
          likes_count: number | null
          media_url: string | null
          post_type: string
          saves_count: number | null
          startup_id: string
          status: string | null
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
          views_count: number | null
          visibility_type: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          external_link_url?: string | null
          flag_reason?: string | null
          id?: string
          is_flagged?: boolean
          likes_count?: number | null
          media_url?: string | null
          post_type?: string
          saves_count?: number | null
          startup_id: string
          status?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id: string
          views_count?: number | null
          visibility_type?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          external_link_url?: string | null
          flag_reason?: string | null
          id?: string
          is_flagged?: boolean
          likes_count?: number | null
          media_url?: string | null
          post_type?: string
          saves_count?: number | null
          startup_id?: string
          status?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
          views_count?: number | null
          visibility_type?: string | null
        }
        Relationships: []
      }
      startup_products: {
        Row: {
          created_at: string
          description: string | null
          id: string
          media_url: string | null
          product_name: string
          startup_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          media_url?: string | null
          product_name?: string
          startup_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          media_url?: string | null
          product_name?: string
          startup_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      startup_profiles: {
        Row: {
          cover_image_url: string | null
          created_at: string
          description: string | null
          founded_year: number | null
          github_url: string | null
          id: string
          industry: string | null
          linkedin_url: string | null
          location: string | null
          logo_url: string | null
          looking_for: string[] | null
          profile_completion_percentage: number | null
          short_description: string | null
          stage: string | null
          startup_name: string
          tagline: string | null
          team_size: string | null
          twitter_url: string | null
          updated_at: string
          user_id: string
          website_url: string | null
        }
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          founded_year?: number | null
          github_url?: string | null
          id?: string
          industry?: string | null
          linkedin_url?: string | null
          location?: string | null
          logo_url?: string | null
          looking_for?: string[] | null
          profile_completion_percentage?: number | null
          short_description?: string | null
          stage?: string | null
          startup_name: string
          tagline?: string | null
          team_size?: string | null
          twitter_url?: string | null
          updated_at?: string
          user_id: string
          website_url?: string | null
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          founded_year?: number | null
          github_url?: string | null
          id?: string
          industry?: string | null
          linkedin_url?: string | null
          location?: string | null
          logo_url?: string | null
          looking_for?: string[] | null
          profile_completion_percentage?: number | null
          short_description?: string | null
          stage?: string | null
          startup_name?: string
          tagline?: string | null
          team_size?: string | null
          twitter_url?: string | null
          updated_at?: string
          user_id?: string
          website_url?: string | null
        }
        Relationships: []
      }
      startup_projects: {
        Row: {
          collaboration_type: string | null
          compensation_type: string | null
          created_at: string
          duration: string | null
          expected_outcome: string | null
          experience_level: string | null
          id: string
          image_url: string | null
          problem_statement: string | null
          roles_required: Json | null
          skills_required: string[] | null
          startup_id: string
          status: string | null
          title: string
          updated_at: string
          user_id: string
          work_mode: string | null
        }
        Insert: {
          collaboration_type?: string | null
          compensation_type?: string | null
          created_at?: string
          duration?: string | null
          expected_outcome?: string | null
          experience_level?: string | null
          id?: string
          image_url?: string | null
          problem_statement?: string | null
          roles_required?: Json | null
          skills_required?: string[] | null
          startup_id: string
          status?: string | null
          title?: string
          updated_at?: string
          user_id: string
          work_mode?: string | null
        }
        Update: {
          collaboration_type?: string | null
          compensation_type?: string | null
          created_at?: string
          duration?: string | null
          expected_outcome?: string | null
          experience_level?: string | null
          id?: string
          image_url?: string | null
          problem_statement?: string | null
          roles_required?: Json | null
          skills_required?: string[] | null
          startup_id?: string
          status?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          work_mode?: string | null
        }
        Relationships: []
      }
      subscription_plans: {
        Row: {
          billing_cycle: string
          created_at: string
          description: string | null
          features: string[]
          id: string
          is_active: boolean
          name: string
          price: number
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          billing_cycle?: string
          created_at?: string
          description?: string | null
          features?: string[]
          id?: string
          is_active?: boolean
          name: string
          price?: number
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          billing_cycle?: string
          created_at?: string
          description?: string | null
          features?: string[]
          id?: string
          is_active?: boolean
          name?: string
          price?: number
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      subscription_requests: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          plan_id: string
          processed_at: string | null
          processed_by: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          plan_id: string
          processed_at?: string | null
          processed_by?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          plan_id?: string
          processed_at?: string | null
          processed_by?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_requests_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["admin_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["admin_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["admin_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          created_at: string
          id: string
          notification_preferences: Json
          phone: string | null
          privacy_settings: Json
          subscription_plan: Database["public"]["Enums"]["subscription_plan"]
          two_factor_enabled: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          notification_preferences?: Json
          phone?: string | null
          privacy_settings?: Json
          subscription_plan?: Database["public"]["Enums"]["subscription_plan"]
          two_factor_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notification_preferences?: Json
          phone?: string | null
          privacy_settings?: Json
          subscription_plan?: Database["public"]["Enums"]["subscription_plan"]
          two_factor_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_status: {
        Row: {
          created_at: string
          id: string
          reason: string | null
          status: string
          suspended_until: string | null
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          reason?: string | null
          status?: string
          suspended_until?: string | null
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string | null
          status?: string
          suspended_until?: string | null
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_subscriptions: {
        Row: {
          created_at: string
          expiry_date: string | null
          id: string
          plan_id: string
          request_id: string | null
          start_date: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          expiry_date?: string | null
          id?: string
          plan_id: string
          request_id?: string | null
          start_date?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expiry_date?: string | null
          id?: string
          plan_id?: string
          request_id?: string | null
          start_date?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_subscriptions_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "subscription_requests"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_send_broadcast: {
        Args: { _audience?: string; _message: string; _title: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["admin_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      admin_role: "admin" | "moderator"
      app_role: "free_user" | "creator" | "startup"
      category_group:
        | "startup_industry"
        | "creator_expertise"
        | "project_skill"
        | "event_topic"
        | "job_skill"
      category_status: "active" | "disabled"
      notification_type:
        | "follow"
        | "event"
        | "application"
        | "post"
        | "system"
        | "mention"
      subscription_plan: "free" | "premium"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      admin_role: ["admin", "moderator"],
      app_role: ["free_user", "creator", "startup"],
      category_group: [
        "startup_industry",
        "creator_expertise",
        "project_skill",
        "event_topic",
        "job_skill",
      ],
      category_status: ["active", "disabled"],
      notification_type: [
        "follow",
        "event",
        "application",
        "post",
        "system",
        "mention",
      ],
      subscription_plan: ["free", "premium"],
    },
  },
} as const
