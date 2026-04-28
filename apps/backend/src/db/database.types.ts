export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      players: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      games: {
        Row: {
          id: string;
          started_at: string;
          ended_at: string | null;
          is_double: boolean;
        };
        Insert: {
          id?: string;
          started_at?: string;
          ended_at?: string | null;
          is_double?: boolean;
        };
        Update: {
          id?: string;
          started_at?: string;
          ended_at?: string | null;
          is_double?: boolean;
        };
        Relationships: [];
      };
      game_players: {
        Row: {
          id: string;
          game_id: string;
          player_name: string;
          penalty_points: number;
          is_winner: boolean;
          placement: number | null;
        };
        Insert: {
          id?: string;
          game_id: string;
          player_name: string;
          penalty_points?: number;
          is_winner?: boolean;
          placement?: number | null;
        };
        Update: {
          id?: string;
          game_id?: string;
          player_name?: string;
          penalty_points?: number;
          is_winner?: boolean;
          placement?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'game_players_game_id_fkey';
            columns: ['game_id'];
            isOneToOne: false;
            referencedRelation: 'games';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
