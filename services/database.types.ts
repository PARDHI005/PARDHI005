
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json }
  | Json[]

export interface Database {
  public: {
    Tables: {
      messages: {
        Row: {
          id: string
          created_at: string
          user_id: string
          role: string
          text: string | null
          functionCall: Json | null
          functionResponse: Json | null
        }
        Insert: {
          id?: string
          created_at?: string
          user_id: string
          role: string
          text?: string | null
          functionCall?: Json | null
          functionResponse?: Json | null
        }
        Update: {
          id?: string
          created_at?: string
          user_id?: string
          role?: string
          text?: string | null
          functionCall?: Json | null
          functionResponse?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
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
  auth: {
      Tables: {
        users: {
          Row: {
            id: string;
            // other user properties can be added here
          };
          Insert: {
            id: string;
          };
          Update: {
            id?: string;
          };
          Relationships: [];
        };
      };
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
