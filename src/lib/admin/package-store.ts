import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidateTag, unstable_cache } from "next/cache";
import { hasFreeExplanationAccess, isPackageFreeTier } from "@/lib/config";
import type { FullQuestion } from "@/lib/types/database";
import {
  SEED_PACKAGES,
  stripSensitiveQuestionFields,
  type SeedPackageDefinition,
} from "@/lib/exam/seed-packages";
import { publishSafeQuestionBundle } from "@/lib/r2/assets";
import {
  createServiceRoleClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export interface PackageSummaryItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  edition_year: number;
  category: string;
  is_free: boolean;
  is_published: boolean;
  duration_minutes: number;
  total_questions: number;
  pg_twk: number;
  pg_tiu: number;
  pg_tkp: number;
  created_at: string;
}

export interface ManagedPackage extends SeedPackageDefinition {
  is_published: boolean;
  r2_bundle_url: string | null;
  bundle_version: number;
  created_at: string;
  is_seed?: boolean;
}

const LOCAL_DATA_DIR = path.join(process.cwd(), ".local-data");
const LOCAL_PACKAGES_FILE = path.join(LOCAL_DATA_DIR, "packages.json");

function hasServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

function defaultSeedManagedPackages(): ManagedPackage[] {
  return SEED_PACKAGES.map((p, idx) => ({
    ...p,
    is_published: true,
    r2_bundle_url: null,
    bundle_version: 1,
    created_at: new Date(Date.UTC(2026, 11, 1 + idx)).toISOString(),
    is_seed: true,
  }));
}

async function readLocalManagedPackages(): Promise<ManagedPackage[]> {
  try {
    const raw = await readFile(LOCAL_PACKAGES_FILE, "utf8");
    const parsed = JSON.parse(raw) as ManagedPackage[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // initialize from seed on first access
  }
  const initial = defaultSeedManagedPackages();
  await writeLocalManagedPackages(initial);
  return initial;
}

async function writeLocalManagedPackages(packages: ManagedPackage[]): Promise<void> {
  await mkdir(LOCAL_DATA_DIR, { recursive: true });
  await writeFile(LOCAL_PACKAGES_FILE, JSON.stringify(packages, null, 2), "utf8");
}

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 72);
}

function invalidatePackagesCache() {
  try {
    revalidateTag("published-packages", "max");
  } catch {
    // aman jika dipanggil di luar request Next.js
  }
}

function comparePackagesForDisplay(
  a: { edition_year: number; is_free: boolean; slug: string; title: string },
  b: { edition_year: number; is_free: boolean; slug: string; title: string }
): number {
  if (b.edition_year !== a.edition_year) return b.edition_year - a.edition_year;
  const aFreeExplain = hasFreeExplanationAccess(a.slug);
  const bFreeExplain = hasFreeExplanationAccess(b.slug);
  if (aFreeExplain !== bFreeExplain) return aFreeExplain ? -1 : 1;
  if (a.is_free !== b.is_free) return a.is_free ? -1 : 1;
  const bySlug = a.slug.localeCompare(b.slug, "id", { numeric: true });
  if (bySlug !== 0) return bySlug;
  return a.title.localeCompare(b.title, "id", { numeric: true });
}

const fetchCachedPublishedPackagesSupabase = unstable_cache(
  async (): Promise<PackageSummaryItem[]> => {
    const supabase = createServiceRoleClient();
    const { data, error } = await supabase
      .from("tryout_packages")
      .select(
        "id, slug, title, description, edition_year, category, is_free, is_published, duration_minutes, total_questions, pg_twk, pg_tiu, pg_tkp, created_at"
      )
      .eq("is_published", true)
      .order("edition_year", { ascending: false })
      .order("slug", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return (data ?? [])
      .map((row) => ({
        id: row.id,
        slug: row.slug,
        title: row.title,
        description: row.description ?? "Paket Tryout SKD CPNS.",
        edition_year: row.edition_year ?? 2026,
        category: row.category ?? "SKD Reguler",
        is_free: isPackageFreeTier(row.slug, row.is_free),
        is_published: row.is_published,
        duration_minutes: row.duration_minutes,
        total_questions: row.total_questions ?? 0,
        pg_twk: row.pg_twk,
        pg_tiu: row.pg_tiu,
        pg_tkp: row.pg_tkp,
        created_at: row.created_at,
      }))
      .sort(comparePackagesForDisplay);
  },
  ["published-packages-summary-v3"],
  { revalidate: 60, tags: ["published-packages"] }
);

/**
 * Daftar ringan paket terpublikasi TANPA join tabel questions(*) + di-cache 60 detik
 * sehingga dashboard & sidebar terbuka instan bahkan dengan ratusan paket.
 */
export async function listPublishedPackageSummaries(): Promise<PackageSummaryItem[]> {
  if (hasServiceRole()) {
    return fetchCachedPublishedPackagesSupabase();
  }

  const all = await readLocalManagedPackages();
  return all
    .filter((p) => p.is_published)
    .sort(comparePackagesForDisplay)
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      description: p.description,
      edition_year: p.edition_year,
      category: p.category,
      is_free: p.is_free,
      is_published: p.is_published,
      duration_minutes: p.duration_minutes,
      total_questions: p.questions.length || p.total_questions,
      pg_twk: p.pg_twk,
      pg_tiu: p.pg_tiu,
      pg_tkp: p.pg_tkp,
      created_at: p.created_at,
    }));
}

export async function listAllManagedPackages(options?: {
  onlyPublished?: boolean;
}): Promise<ManagedPackage[]> {
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    let query = supabase
      .from("tryout_packages")
      .select(
        "id, slug, title, description, edition_year, category, is_free, is_published, duration_minutes, total_questions, pg_twk, pg_tiu, pg_tkp, r2_bundle_url, bundle_version, created_at"
      )
      .order("edition_year", { ascending: false })
      .order("slug", { ascending: true });

    if (options?.onlyPublished) {
      query = query.eq("is_published", true);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(error.message);
    }

    return (data ?? [])
      .map((row) => ({
        id: row.id,
        slug: row.slug,
        title: row.title,
        description: row.description ?? "Paket Tryout SKD CPNS.",
        edition_year: row.edition_year ?? 2026,
        category: row.category ?? "SKD Reguler",
        is_free: isPackageFreeTier(row.slug, row.is_free),
        is_published: row.is_published,
        duration_minutes: row.duration_minutes,
        total_questions: row.total_questions ?? 0,
        pg_twk: row.pg_twk,
        pg_tiu: row.pg_tiu,
        pg_tkp: row.pg_tkp,
        r2_bundle_url: row.r2_bundle_url,
        bundle_version: row.bundle_version ?? 1,
        created_at: row.created_at,
        questions: [],
      }))
      .sort(comparePackagesForDisplay);
  }

  const all = await readLocalManagedPackages();
  const filtered = options?.onlyPublished ? all.filter((p) => p.is_published) : all;
  return filtered.sort(comparePackagesForDisplay);
}

export async function getManagedPackageById(id: string): Promise<ManagedPackage | null> {
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data: row, error } = await supabase
      .from("tryout_packages")
      .select("*, questions(*)")
      .eq("id", id)
      .maybeSingle();
    if (error || !row) return null;
    const qs = Array.isArray(row.questions)
      ? ([...row.questions] as FullQuestion[]).sort((a, b) => a.order_number - b.order_number)
      : [];
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description ?? "Paket Tryout SKD CPNS.",
      edition_year: row.edition_year ?? 2026,
      category: row.category ?? "SKD Reguler",
      is_free: isPackageFreeTier(row.slug, row.is_free),
      is_published: row.is_published,
      duration_minutes: row.duration_minutes,
      total_questions: qs.length || row.total_questions,
      pg_twk: row.pg_twk,
      pg_tiu: row.pg_tiu,
      pg_tkp: row.pg_tkp,
      r2_bundle_url: row.r2_bundle_url,
      bundle_version: row.bundle_version ?? 1,
      created_at: row.created_at,
      questions: qs,
    };
  }
  const all = await readLocalManagedPackages();
  return all.find((p) => p.id === id) ?? null;
}

export async function getManagedPackageBySlug(slug: string): Promise<ManagedPackage | null> {
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data: row, error } = await supabase
      .from("tryout_packages")
      .select("*, questions(*)")
      .eq("slug", slug)
      .maybeSingle();
    if (error || !row) return null;
    const qs = Array.isArray(row.questions)
      ? ([...row.questions] as FullQuestion[]).sort((a, b) => a.order_number - b.order_number)
      : [];
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description ?? "Paket Tryout SKD CPNS.",
      edition_year: row.edition_year ?? 2026,
      category: row.category ?? "SKD Reguler",
      is_free: isPackageFreeTier(row.slug, row.is_free),
      is_published: row.is_published,
      duration_minutes: row.duration_minutes,
      total_questions: qs.length || row.total_questions,
      pg_twk: row.pg_twk,
      pg_tiu: row.pg_tiu,
      pg_tkp: row.pg_tkp,
      r2_bundle_url: row.r2_bundle_url,
      bundle_version: row.bundle_version ?? 1,
      created_at: row.created_at,
      questions: qs,
    };
  }
  const all = await readLocalManagedPackages();
  return all.find((p) => p.slug === slug) ?? null;
}

export interface CreatePackageInput {
  title: string;
  slug?: string;
  description: string;
  edition_year: number;
  category: string;
  is_free: boolean;
  duration_minutes: number;
  pg_twk: number;
  pg_tiu: number;
  pg_tkp: number;
}

export async function createManagedPackage(
  input: CreatePackageInput
): Promise<ManagedPackage> {
  const baseSlug = slugifyTitle(input.slug?.trim() || input.title) || `paket-${Date.now()}`;

  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data, error } = await supabase
      .from("tryout_packages")
      .insert({
        slug: baseSlug,
        title: input.title.trim(),
        description: input.description.trim(),
        edition_year: input.edition_year,
        category: input.category.trim() || "SKD Reguler",
        is_free: input.is_free,
        is_published: false,
        duration_minutes: input.duration_minutes,
        total_questions: 0,
        pg_twk: input.pg_twk,
        pg_tiu: input.pg_tiu,
        pg_tkp: input.pg_tkp,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "Gagal membuat paket tryout baru.");
    }

    invalidatePackagesCache();

    return {
      id: data.id,
      slug: data.slug,
      title: data.title,
      description: data.description ?? "",
      edition_year: data.edition_year ?? input.edition_year,
      category: data.category ?? input.category,
      is_free: data.is_free,
      is_published: data.is_published,
      duration_minutes: data.duration_minutes,
      total_questions: 0,
      pg_twk: data.pg_twk,
      pg_tiu: data.pg_tiu,
      pg_tkp: data.pg_tkp,
      r2_bundle_url: null,
      bundle_version: 1,
      created_at: data.created_at,
      questions: [],
    };
  }

  const all = await readLocalManagedPackages();
  const uniqueSlug = all.some((p) => p.slug === baseSlug)
    ? `${baseSlug}-${Date.now().toString().slice(-4)}`
    : baseSlug;

  const created: ManagedPackage = {
    id: crypto.randomUUID(),
    slug: uniqueSlug,
    title: input.title.trim(),
    description: input.description.trim() || "Paket Tryout SKD CPNS (TWK, TIU, TKP).",
    edition_year: input.edition_year,
    category: input.category.trim() || "SKD Reguler",
    is_free: input.is_free,
    is_published: false,
    duration_minutes: input.duration_minutes,
    total_questions: 0,
    pg_twk: input.pg_twk,
    pg_tiu: input.pg_tiu,
    pg_tkp: input.pg_tkp,
    r2_bundle_url: null,
    bundle_version: 1,
    created_at: new Date().toISOString(),
    questions: [],
  };

  all.unshift(created);
  await writeLocalManagedPackages(all);
  return created;
}

export async function updateManagedPackage(
  id: string,
  patch: Partial<
    Pick<
      ManagedPackage,
      | "title"
      | "description"
      | "edition_year"
      | "category"
      | "is_free"
      | "is_published"
      | "duration_minutes"
      | "pg_twk"
      | "pg_tiu"
      | "pg_tkp"
    >
  >
): Promise<ManagedPackage | null> {
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { error } = await supabase
      .from("tryout_packages")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) throw new Error(error.message);
    invalidatePackagesCache();
    return getManagedPackageById(id);
  }

  const all = await readLocalManagedPackages();
  const idx = all.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  all[idx] = { ...all[idx], ...patch };
  await writeLocalManagedPackages(all);
  return all[idx];
}

export async function deleteManagedPackage(id: string): Promise<boolean> {
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { error } = await supabase.from("tryout_packages").delete().eq("id", id);
    if (!error) invalidatePackagesCache();
    return !error;
  }

  const all = await readLocalManagedPackages();
  const next = all.filter((p) => p.id !== id);
  if (next.length === all.length) return false;
  await writeLocalManagedPackages(next);
  return true;
}

export async function addOrImportQuestions(params: {
  packageId: string;
  incoming: Omit<FullQuestion, "id" | "order_number">[];
  mode: "append" | "replace";
}): Promise<{ totalQuestions: number; addedCount: number }> {
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    if (params.mode === "replace") {
      await supabase.from("questions").delete().eq("package_id", params.packageId);
    }

    const { data: existing } = await supabase
      .from("questions")
      .select("order_number")
      .eq("package_id", params.packageId)
      .order("order_number", { ascending: false })
      .limit(1);

    const startOrder = params.mode === "replace" ? 1 : (existing?.[0]?.order_number ?? 0) + 1;

    const rows = params.incoming.map((q, i) => ({
      package_id: params.packageId,
      order_number: startOrder + i,
      subtest: q.subtest,
      topic: q.topic,
      question_text: q.question_text,
      image_url: q.image_url ?? null,
      options: q.options,
      answer_key: q.answer_key,
      explanation: q.explanation,
    }));

    const { error } = await supabase.from("questions").insert(rows);
    if (error) throw new Error(error.message);

    const total = startOrder - 1 + rows.length;
    await supabase
      .from("tryout_packages")
      .update({ total_questions: total, updated_at: new Date().toISOString() })
      .eq("id", params.packageId);

    invalidatePackagesCache();
    return { totalQuestions: total, addedCount: rows.length };
  }

  const all = await readLocalManagedPackages();
  const idx = all.findIndex((p) => p.id === params.packageId);
  if (idx === -1) throw new Error("Paket tidak ditemukan.");

  const baseList = params.mode === "replace" ? [] : [...all[idx].questions];
  const added: FullQuestion[] = params.incoming.map((q, i) => ({
    ...q,
    id: crypto.randomUUID(),
    order_number: baseList.length + i + 1,
  }));

  const merged = [...baseList, ...added];
  all[idx] = {
    ...all[idx],
    questions: merged,
    total_questions: merged.length,
  };
  await writeLocalManagedPackages(all);
  return { totalQuestions: merged.length, addedCount: added.length };
}

export async function deleteQuestionFromPackage(
  packageId: string,
  questionId: string
): Promise<boolean> {
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { error } = await supabase
      .from("questions")
      .delete()
      .eq("id", questionId)
      .eq("package_id", packageId);
    if (error) return false;

    const { data: remaining } = await supabase
      .from("questions")
      .select("id")
      .eq("package_id", packageId)
      .order("order_number", { ascending: true });

    const count = remaining?.length ?? 0;
    await supabase
      .from("tryout_packages")
      .update({ total_questions: count })
      .eq("id", packageId);
    invalidatePackagesCache();
    return true;
  }

  const all = await readLocalManagedPackages();
  const idx = all.findIndex((p) => p.id === packageId);
  if (idx === -1) return false;

  const remaining = all[idx].questions
    .filter((q) => q.id !== questionId)
    .map((q, i) => ({ ...q, order_number: i + 1 }));

  all[idx] = {
    ...all[idx],
    questions: remaining,
    total_questions: remaining.length,
  };
  await writeLocalManagedPackages(all);
  return true;
}

export async function publishPackageWithBundle(id: string): Promise<{
  bundleUrl: string;
  bundleVersion: number;
  storage: "r2" | "supabase" | "local";
}> {
  const pkg = await getManagedPackageById(id);
  if (!pkg) throw new Error("Paket tidak ditemukan.");
  if (pkg.questions.length === 0) {
    throw new Error("Tambahkan minimal 1 soal sebelum mempublikasikan paket.");
  }

  const nextVersion = (pkg.bundle_version ?? 0) + 1;
  const safeQuestions = pkg.questions.map(stripSensitiveQuestionFields);
  const { bundleUrl, storage } = await publishSafeQuestionBundle({
    slug: pkg.slug,
    version: nextVersion,
    questions: safeQuestions,
  });

  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    await supabase
      .from("tryout_packages")
      .update({
        is_published: true,
        r2_bundle_url: bundleUrl,
        bundle_version: nextVersion,
        total_questions: pkg.questions.length,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    invalidatePackagesCache();
  } else {
    const all = await readLocalManagedPackages();
    const idx = all.findIndex((p) => p.id === id);
    if (idx !== -1) {
      all[idx] = {
        ...all[idx],
        is_published: true,
        r2_bundle_url: bundleUrl,
        bundle_version: nextVersion,
        total_questions: pkg.questions.length,
      };
      await writeLocalManagedPackages(all);
    }
  }

  return { bundleUrl, bundleVersion: nextVersion, storage };
}
