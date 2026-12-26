export type StudyMaterialRow = {
  id: number;
  title: string;
  description: string;
  class_level: number;
  subject: string;
  chapter_name: string;
  file_path: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type StudyMaterialSearchRow = {
  id: number;
  title: string;
  description: string;
  class_level: number;
  subject: string;
  chapter_name: string;
  file_name: string;
  file_size: number;
  created_at: string;
  total_count: number;
};

export type PastPaperRow = {
  id: number;
  title: string;
  description: string;
  class_level: number;
  subject: string;
  board: string;
  exam_year: number;
  file_path: string;
  file_name: string;
  file_size: number | null;
  mime_type: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type PastPaperSearchRow = {
  id: number;
  title: string;
  description: string;
  class_level: number;
  subject: string;
  board: string;
  exam_year: number;
  file_name: string;
  file_size: number | null;
  created_at: string;
  total_count: number;
};

export type StudySessionRow = {
  id: string;
  user_id: string;
  username: string;
  subject: string;
  topic: string;
  start_time: string;
  end_time: string;
  is_completed: boolean;
  created_at: string;
};

export type StudyTaskRow = {
  id: string;
  user_id: string;
  username: string;
  title: string;
  description: string;
  subject: string;
  priority: "Low" | "Medium" | "High";
  due_date: string | null;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
};

export type StudyGoalRow = {
  id: string;
  user_id: string;
  username: string;
  daily_goal_hours: number;
  weekly_goal_hours: number;
  created_at: string;
  updated_at: string;
};

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json }
  | Json[];

export interface Database {
  public: {
    Tables: {
      quiz_sessions: {
        Row: {
          id: string;
          user_id: string;
          answers: Json;
          review: Json;
          expires_at: string;
          created_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          answers: Json;
          review: Json;
          expires_at: string;
          created_at?: string;
        };
        Update: Partial<{
          answers: Json;
          review: Json;
          expires_at: string;
        }>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          username: string;
          full_name: string;
          class_level: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          username: string;
          full_name: string;
          class_level: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<{
          id: string;
          email: string;
          username: string;
          full_name: string;
          class_level: string;
          created_at: string;
          updated_at: string;
        }>;
        Relationships: [];
      };
      user_preferences: {
        Row: {
          user_id: string;
          preferred_class: number | null;
          preferred_board: string;
          preferred_subjects: string[];
          academic_preferences: string;
          theme: "dark" | "light" | "system";
          language: string;
          timezone: string;
          date_format: string;
          study_reminders_enabled: boolean;
          task_reminders_enabled: boolean;
          exam_reminders_enabled: boolean;
          goal_reminders_enabled: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          preferred_class?: number | null;
          preferred_board?: string;
          preferred_subjects?: string[];
          academic_preferences?: string;
          theme?: "dark" | "light" | "system";
          language?: string;
          timezone?: string;
          date_format?: string;
          study_reminders_enabled?: boolean;
          task_reminders_enabled?: boolean;
          exam_reminders_enabled?: boolean;
          goal_reminders_enabled?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<{
          preferred_class: number | null;
          preferred_board: string;
          preferred_subjects: string[];
          academic_preferences: string;
          theme: "dark" | "light" | "system";
          language: string;
          timezone: string;
          date_format: string;
          study_reminders_enabled: boolean;
          task_reminders_enabled: boolean;
          exam_reminders_enabled: boolean;
          goal_reminders_enabled: boolean;
          updated_at: string;
        }>;
        Relationships: [];
      };
      account_deletion_requests: {
        Row: {
          id: string;
          user_id: string;
          status: "pending" | "reviewed" | "completed" | "cancelled";
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          status?: "pending" | "reviewed" | "completed" | "cancelled";
          created_at?: string;
        };
        Update: Partial<{
          status: "pending" | "reviewed" | "completed" | "cancelled";
        }>;
        Relationships: [];
      };
      study_materials: {
        Row: StudyMaterialRow;
        Insert: Omit<
          StudyMaterialRow,
          "id" | "created_at" | "updated_at" | "is_published" | "mime_type"
        > &
          Partial<
            Pick<
              StudyMaterialRow,
              "id" | "created_at" | "updated_at" | "is_published" | "mime_type"
            >
          >;
        Update: Partial<StudyMaterialRow>;
        Relationships: [];
      };
      past_papers: {
        Row: PastPaperRow;
        Insert: Omit<
          PastPaperRow,
          "id" | "created_at" | "updated_at" | "is_published" | "mime_type"
        > &
          Partial<
            Pick<
              PastPaperRow,
              "id" | "created_at" | "updated_at" | "is_published" | "mime_type"
            >
          >;
        Update: Partial<PastPaperRow>;
        Relationships: [];
      };
      saved_resources: {
        Row: {
          id: number;
          user_id: string;
          resource_type: "study_material" | "past_paper";
          resource_id: string;
          is_favorite: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          resource_type: "study_material" | "past_paper";
          resource_id: string;
          is_favorite?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<{
          id: number;
          user_id: string;
          resource_type: "study_material" | "past_paper";
          resource_id: string;
          is_favorite: boolean;
          created_at: string;
          updated_at: string;
        }>;
        Relationships: [];
      };
      study_sessions: {
        Row: StudySessionRow;
        Insert: Omit<StudySessionRow, "id" | "created_at" | "is_completed"> &
          Partial<Pick<StudySessionRow, "id" | "created_at" | "is_completed">>;
        Update: Partial<StudySessionRow>;
        Relationships: [];
      };
      study_tasks: {
        Row: StudyTaskRow;
        Insert: Omit<
          StudyTaskRow,
          "id" | "created_at" | "updated_at" | "is_completed"
        > &
          Partial<
            Pick<
              StudyTaskRow,
              "id" | "created_at" | "updated_at" | "is_completed"
            >
          >;
        Update: Partial<StudyTaskRow>;
        Relationships: [];
      };
      study_goals: {
        Row: StudyGoalRow;
        Insert: Omit<StudyGoalRow, "id" | "created_at" | "updated_at"> &
          Partial<Pick<StudyGoalRow, "id" | "created_at" | "updated_at">>;
        Update: Partial<StudyGoalRow>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      search_study_materials: {
        Args: Record<string, unknown> & {
          p_search: string | null;
          p_class_level: number | null;
          p_subject: string | null;
          p_page: number;
          p_page_size: number;
        };
        Returns: StudyMaterialSearchRow[];
      };
      search_past_papers: {
        Args: Record<string, unknown> & {
          p_search: string | null;
          p_class_level: number | null;
          p_subject: string | null;
          p_board: string | null;
          p_exam_year: number | null;
          p_page: number;
          p_page_size: number;
        };
        Returns: PastPaperSearchRow[];
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}
