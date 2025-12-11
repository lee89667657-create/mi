export type PostureType =
  | "normal"
  | "forward_head"
  | "rounded_shoulder"
  | "anterior_pelvic_tilt"
  | "posterior_pelvic_tilt"
  | "sway_back"
  | "flat_back"
  | "kyphosis"
  | "lordosis"
  | "scoliosis"
  | "knee_valgus";

export type Severity = "normal" | "mild" | "moderate" | "severe";

export interface PostureAnalysisResult {
  type: string;
  score: number;
  severity: Severity;
  angle?: number;
  description: string;
}

export interface StaticAnalysisData {
  front: PostureAnalysisResult[];
  side: PostureAnalysisResult[];
  back: PostureAnalysisResult[];
  overallScore: number;
  postureTypes: PostureType[];
  timestamp: string;
}

export interface SquatAnalysisData {
  repCount: number;
  averageDepth: number;
  kneeAlignment: number;
  hipHinge: number;
  ankleFlexion: number;
  feedback: string[];
  timestamp: string;
}

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      posture_reports: {
        Row: {
          id: string;
          user_id: string;
          front_image_url: string | null;
          side_image_url: string | null;
          back_image_url: string | null;
          analysis_data: StaticAnalysisData;
          posture_types: PostureType[];
          overall_score: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          front_image_url?: string | null;
          side_image_url?: string | null;
          back_image_url?: string | null;
          analysis_data: StaticAnalysisData;
          posture_types: PostureType[];
          overall_score: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          front_image_url?: string | null;
          side_image_url?: string | null;
          back_image_url?: string | null;
          analysis_data?: StaticAnalysisData;
          posture_types?: PostureType[];
          overall_score?: number;
          created_at?: string;
        };
      };
      exercise_history: {
        Row: {
          id: string;
          user_id: string;
          exercise_type: string;
          exercise_name: string;
          duration_seconds: number;
          rep_count: number | null;
          analysis_data: SquatAnalysisData | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          exercise_type: string;
          exercise_name: string;
          duration_seconds: number;
          rep_count?: number | null;
          analysis_data?: SquatAnalysisData | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          exercise_type?: string;
          exercise_name?: string;
          duration_seconds?: number;
          rep_count?: number | null;
          analysis_data?: SquatAnalysisData | null;
          created_at?: string;
        };
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
}
