import { cache } from "react";
import { redirect } from "next/navigation";
import { type PlanType } from "@/lib/config";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { listPublishedPackageSummaries } from "@/lib/admin/package-store";
import { listUserAttemptsLocal } from "@/lib/exam/attempt-store";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export interface DashboardPackageItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  edition_year: number;
  category: string;
  is_free: boolean;
  duration_minutes: number;
  total_questions: number;
  pg_twk: number;
  pg_tiu: number;
  pg_tkp: number;
}

export interface DashboardAttemptItem {
  id: string;
  package_slug: string;
  package_title: string;
  edition_year: number;
  score_twk: number;
  score_tiu: number;
  score_tkp: number;
  total_score: number;
  passed_pg: boolean;
  submitted_at: string;
}

export interface DashboardContextData {
  userId: string;
  userName: string;
  userEmail: string;
  userRole: "user" | "admin";
  planType: PlanType;
  premiumUntil: string | null;
  isPremium: boolean;
  isDemo: boolean;
  supabaseReady: boolean;
  packages: DashboardPackageItem[];
  attempts: DashboardAttemptItem[];
  completedCount: number;
  bestScore: number | null;
}

async function fetchAttemptsForUser(
  userId: string,
  supabaseReady: boolean
): Promise<DashboardAttemptItem[]> {
  if (supabaseReady) {
    const supabase = await createServerSupabaseClient();
    const { data: dbAttempts } = await supabase
      .from("exam_attempts")
      .select(
        "id, score_twk, score_tiu, score_tkp, total_score, passed_pg, submitted_at, tryout_packages(slug, title, edition_year)"
      )
      .eq("user_id", userId)
      .eq("status", "submitted")
      .order("submitted_at", { ascending: false })
      .limit(30);

    if (!dbAttempts || dbAttempts.length === 0) return [];

    return dbAttempts.map((row) => {
      const pkgRel = Array.isArray(row.tryout_packages)
        ? row.tryout_packages[0]
        : row.tryout_packages;
      return {
        id: row.id,
        package_slug: pkgRel?.slug ?? "",
        package_title: pkgRel?.title ?? "Paket Tryout SKD",
        edition_year: pkgRel?.edition_year ?? 2026,
        score_twk: row.score_twk,
        score_tiu: row.score_tiu,
        score_tkp: row.score_tkp,
        total_score: row.total_score,
        passed_pg: row.passed_pg,
        submitted_at: row.submitted_at ?? new Date().toISOString(),
      };
    });
  }

  const localAttempts = await listUserAttemptsLocal(userId);
  return localAttempts.map((a) => ({
    id: a.id,
    package_slug: a.packageSlug,
    package_title: a.packageTitle,
    edition_year: a.editionYear,
    score_twk: a.scoreTwk,
    score_tiu: a.scoreTiu,
    score_tkp: a.scoreTkp,
    total_score: a.totalScore,
    passed_pg: a.passedPg,
    submitted_at: a.submittedAt ?? a.startedAt,
  }));
}

/**
 * Di-deduplikasi via React.cache() dan menjalankan fetch packages + attempts secara paralel.
 */
const loadDashboardContextCached = cache(async (): Promise<DashboardContextData | null> => {
  const session = await getAuthenticatedSession();
  if (!session) return null;

  const supabaseReady = isSupabaseServerConfigured();

  const [publishedSummaries, attempts] = await Promise.all([
    listPublishedPackageSummaries(),
    fetchAttemptsForUser(session.userId, supabaseReady),
  ]);

  const packages: DashboardPackageItem[] = publishedSummaries.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    description: p.description,
    edition_year: p.edition_year,
    category: p.category,
    is_free: p.is_free,
    duration_minutes: p.duration_minutes,
    total_questions: p.total_questions,
    pg_twk: p.pg_twk,
    pg_tiu: p.pg_tiu,
    pg_tkp: p.pg_tkp,
  }));

  const completedCount = attempts.length;
  const bestScore =
    attempts.length > 0 ? Math.max(...attempts.map((a) => a.total_score)) : null;

  return {
    userId: session.userId,
    userName: session.fullName,
    userEmail: session.email,
    userRole: session.role,
    planType: session.planType,
    premiumUntil: session.premiumUntil,
    isPremium: session.isPremium,
    isDemo: session.isDemo,
    supabaseReady,
    packages,
    attempts,
    completedCount,
    bestScore,
  };
});

export async function getDashboardContext(
  currentPath = "/dashboard"
): Promise<DashboardContextData> {
  const ctx = await loadDashboardContextCached();
  if (!ctx) {
    redirect(`/login?next=${encodeURIComponent(currentPath)}`);
  }
  return ctx;
}
