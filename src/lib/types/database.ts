import type { PlanType } from "@/lib/config";

export type SubtestType = "TWK" | "TIU" | "TKP";
export type OptionKey = "A" | "B" | "C" | "D" | "E";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: "user" | "admin";
  plan_type: PlanType;
  premium_until: string | null;
  active_session_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface TryoutPackage {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  edition_year: number;
  category: string;
  is_free: boolean;
  is_published: boolean;
  duration_minutes: number;
  total_questions: number;
  pg_twk: number;
  pg_tiu: number;
  pg_tkp: number;
  r2_bundle_url: string | null;
  bundle_version: number;
  created_at: string;
}

export interface QuestionOption {
  key: OptionKey;
  text: string;
  image_url?: string | null;
}

/** Versi soal aman yang boleh dikirim saat ujian berlangsung (TANPA kunci & pembahasan) */
export interface PublicQuestion {
  id: string;
  order_number: number;
  subtest: SubtestType;
  topic: string;
  question_text: string;
  image_url?: string | null;
  options: QuestionOption[];
}

/** Versi soal lengkap — HANYA boleh diakses server & dikembalikan ke akun Premium */
export interface FullQuestion extends PublicQuestion {
  answer_key: Record<OptionKey, number>;
  explanation: string;
}

export interface ExamAttemptSummary {
  id: string;
  package_id: string;
  status: "in_progress" | "submitted" | "expired";
  started_at: string;
  expires_at: string;
  submitted_at: string | null;
  score_twk: number;
  score_tiu: number;
  score_tkp: number;
  total_score: number;
  passed_pg: boolean;
}
