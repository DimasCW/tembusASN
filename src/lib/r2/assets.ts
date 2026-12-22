import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PublicQuestion } from "@/lib/types/database";
import {
  createServiceRoleClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/svg+xml": "svg",
};

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB
const SUPABASE_BUCKET = "question-assets";

interface R2BucketLike {
  put(
    key: string,
    value: ArrayBuffer | string,
    options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }
  ): Promise<unknown>;
}

async function getOptionalR2Bucket(): Promise<R2BucketLike | null> {
  try {
    const mod = await import("@opennextjs/cloudflare");
    const ctx = await mod.getCloudflareContext({ async: true });
    const env = ctx?.env as Record<string, unknown> | undefined;
    const bucket = env?.TRYOUT_ASSETS as R2BucketLike | undefined;
    if (bucket && typeof bucket.put === "function") {
      return bucket;
    }
  } catch {
    // R2 opsional — lanjut cek Supabase Storage atau lokal
  }
  return null;
}

function hasSupabaseServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

async function ensureSupabaseBucket() {
  const supabase = createServiceRoleClient();
  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = buckets?.some((b) => b.name === SUPABASE_BUCKET);
  if (!exists) {
    await supabase.storage.createBucket(SUPABASE_BUCKET, {
      public: true,
      fileSizeLimit: MAX_UPLOAD_BYTES,
    });
  }
  return supabase;
}

export async function uploadQuestionImage(file: File): Promise<{
  url: string;
  storage: "r2" | "supabase" | "local";
}> {
  const ext = ALLOWED_IMAGE_TYPES[file.type];
  if (!ext) {
    throw new Error("Format gambar harus WebP, PNG, JPG, atau SVG.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Ukuran gambar maksimal 2 MB.");
  }

  const safeId = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  const key = `questions/${Date.now()}-${safeId}.${ext}`;
  const buffer = await file.arrayBuffer();

  // 1. Jika Cloudflare R2 binding tersedia, pakai R2
  const r2 = await getOptionalR2Bucket();
  if (r2) {
    await r2.put(key, buffer, {
      httpMetadata: {
        contentType: file.type,
        cacheControl: "public, max-age=31536000, immutable",
      },
    });
    const base = (process.env.R2_PUBLIC_BASE_URL ?? "").replace(/\/$/, "");
    return {
      url: base ? `${base}/${key}` : `/${key}`,
      storage: "r2",
    };
  }

  // 2. Tanpa kartu kredit: pakai Supabase Storage (gratis 1 GB, langsung HTTPS publik)
  if (hasSupabaseServiceRole()) {
    const supabase = await ensureSupabaseBucket();
    const { error } = await supabase.storage
      .from(SUPABASE_BUCKET)
      .upload(key, buffer, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: true,
      });

    if (error) {
      throw new Error(`Upload Supabase Storage gagal: ${error.message}`);
    }

    const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(key);
    return {
      url: data.publicUrl,
      storage: "supabase",
    };
  }

  // 3. Fallback penyimpanan lokal untuk development offline
  const localDir = path.join(process.cwd(), "public", "uploads", "questions");
  await mkdir(localDir, { recursive: true });
  const fileName = `${Date.now()}-${safeId}.${ext}`;
  await writeFile(path.join(localDir, fileName), Buffer.from(buffer));

  return {
    url: `/uploads/questions/${fileName}`,
    storage: "local",
  };
}

/**
 * Menulis bundle JSON publik paket soal (TANPA answer_key & explanation)
 * ke R2 / Supabase Storage / lokal agar 1.000+ peserta serentak tidak membebani DB.
 */
export async function publishSafeQuestionBundle(params: {
  slug: string;
  version: number;
  questions: PublicQuestion[];
}): Promise<{ bundleUrl: string; storage: "r2" | "supabase" | "local" }> {
  const key = `bundles/${params.slug}-v${params.version}.json`;
  const payload = JSON.stringify({
    slug: params.slug,
    version: params.version,
    generatedAt: new Date().toISOString(),
    questions: params.questions,
  });

  const r2 = await getOptionalR2Bucket();
  if (r2) {
    await r2.put(key, payload, {
      httpMetadata: {
        contentType: "application/json; charset=utf-8",
        cacheControl: "public, max-age=31536000, immutable",
      },
    });
    const base = (process.env.R2_PUBLIC_BASE_URL ?? "").replace(/\/$/, "");
    return {
      bundleUrl: base ? `${base}/${key}` : `/${key}`,
      storage: "r2",
    };
  }

  if (hasSupabaseServiceRole()) {
    const supabase = await ensureSupabaseBucket();
    const { error } = await supabase.storage
      .from(SUPABASE_BUCKET)
      .upload(key, new TextEncoder().encode(payload), {
        contentType: "application/json; charset=utf-8",
        cacheControl: "31536000",
        upsert: true,
      });

    if (error) {
      throw new Error(`Upload bundle ke Supabase Storage gagal: ${error.message}`);
    }

    const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(key);
    return {
      bundleUrl: data.publicUrl,
      storage: "supabase",
    };
  }

  const localDir = path.join(process.cwd(), ".local-data", "bundles");
  await mkdir(localDir, { recursive: true });
  await writeFile(
    path.join(localDir, `${params.slug}-v${params.version}.json`),
    payload,
    "utf8"
  );

  return {
    bundleUrl: `/api/bundles/${params.slug}-v${params.version}.json`,
    storage: "local",
  };
}
