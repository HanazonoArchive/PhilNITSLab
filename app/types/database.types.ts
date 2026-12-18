export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          avatar_url: string | null
          updated_at: string
          created_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          avatar_url?: string | null
          updated_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          avatar_url?: string | null
          updated_at?: string
          created_at?: string
        }
      }
      submissions: {
        Row: {
          id: string
          user_id: string
          exam_id: string
          score: number
          correct_count: number
          wrong_count: number
          total_questions: number
          time_taken: number
          answers: Json
          topic_breakdown: Json
          completed_at: string
        }
        Insert: {
          id?: string
          user_id: string
          exam_id: string
          score: number
          correct_count: number
          wrong_count: number
          total_questions: number
          time_taken: number
          answers?: Json
          topic_breakdown?: Json
          completed_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          exam_id?: string
          score?: number
          correct_count?: number
          wrong_count?: number
          total_questions?: number
          time_taken?: number
          answers?: Json
          topic_breakdown?: Json
          completed_at?: string
        }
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
  }
}
