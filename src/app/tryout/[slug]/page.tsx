import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  FileCheck2,
  Keyboard,
  Lock,
  ShieldCheck,
  SunMoon,
  Zap,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { hasFreeExplanationAccess } from "@/lib/config";
import { getPackageBySlug } from "@/lib/exam/attempt-store";
import { StartTryoutButton } from "@/components/exam/start-tryout-button";

interface TryoutIntroPageProps {
  params: Promise<{ slug: string }>;
}

export default async function TryoutIntroPage({ params }: TryoutIntroPageProps) {
  const { slug } = await params;

  // Semua paket termasuk gratis wajib login
  const session = await getAuthenticatedSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(`/tryout/${slug}`)}`);
  }

  const pkg = await getPackageBySlug(slug);
  if (!pkg) {
    notFound();
  }

  const canStart = pkg.is_free || session.isPremium || session.role === "admin";
  const freeExplain = hasFreeExplanationAccess(pkg.slug);
  const twkCount = pkg.questions.filter((q) => q.subtest === "TWK").length;
  const tiuCount = pkg.questions.filter((q) => q.subtest === "TIU").length;
  const tkpCount = pkg.questions.filter((q) => q.subtest === "TKP").length;

  return (
    <div className="min-h-screen bg-[#0A0A0C]">
      <header className="border-b border-white/[0.08] bg-[#0A0A0C]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <BrandLogo href="/dashboard" />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A9AA6] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-white/[0.1] bg-[#121215] p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                freeExplain
                  ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                  : pkg.is_free
                    ? "border-[#00D2FF]/35 bg-[#00D2FF]/12 text-[#7DE2FF]"
                    : "border-amber-400/40 bg-amber-500/15 text-amber-200"
              }`}
            >
              {freeExplain
                ? "Gratis + Pembahasan Penuh"
                : pkg.is_free
                  ? "Soal Gratis (Pembahasan Akses Penuh)"
                  : "Eksklusif VIP Berlangganan"}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#00D2FF]/25 bg-[#00D2FF]/10 px-3 py-1 font-mono text-xs font-semibold text-[#7DE2FF]">
              <Calendar className="h-3 w-3" />
              CPNS {pkg.edition_year}
            </span>
            <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs text-[#9A9AA6]">
              {pkg.category}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold text-white sm:text-3xl">{pkg.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#9A9AA6]">{pkg.description}</p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              {
                title: "TWK",
                count: `${twkCount} Soal`,
                pg: `PG ${pkg.pg_twk}`,
                rule: "Benar +5 • Salah 0",
              },
              {
                title: "TIU",
                count: `${tiuCount} Soal`,
                pg: `PG ${pkg.pg_tiu}`,
                rule: "Benar +5 • Salah 0",
              },
              {
                title: "TKP",
                count: `${tkpCount} Soal`,
                pg: `PG ${pkg.pg_tkp}`,
                rule: "Skala Poin 1 – 5",
              },
            ].map((sub) => (
              <div
                key={sub.title}
                className="rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{sub.title}</span>
                  <span className="text-xs font-semibold text-[#00D2FF]">{sub.pg}</span>
                </div>
                <div className="mt-1 text-xs text-[#C8C8D4]">{sub.count}</div>
                <div className="mt-0.5 text-[11px] text-[#7A7A88]">{sub.rule}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-xs text-[#B4B4C2]">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-[#00D2FF]" />
              <span>
                Durasi ujian <strong>{pkg.duration_minutes} menit</strong> — timer berjalan
                berdasarkan waktu server dan otomatis tersimpan jika halaman di-refresh.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                Skor TWK, TIU, TKP dan status kelulusan Passing Grade langsung muncul setelah
                ujian dikumpulkan.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <SunMoon className="h-4 w-4 shrink-0 text-[#A78BFA]" />
              <span>
                Tersedia tombol <strong>Mode Gelap / Mode Terang CAT Klasik</strong> di dalam
                ruang ujian.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Keyboard className="h-4 w-4 shrink-0 text-[#9A9AA6]" />
              <span>
                Pintasan keyboard laptop: tekan <code>A–E</code> pilih jawaban, <code>←/→</code>{" "}
                pindah soal, <code>R</code> tandai ragu-ragu. Tersedia pula{" "}
                <strong>Preset Urutan Subtes</strong> (TKP Dulu / TIU Dulu) &amp;{" "}
                <strong>Kertas Buram Digital</strong> di ruang ujian.
              </span>
            </div>
          </div>

          {/* Brain Warm-Up 60s Shortcut */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-amber-500/[0.07] px-4 py-3 text-xs">
            <span className="inline-flex items-center gap-2 text-amber-100">
              <Zap className="h-4 w-4 shrink-0 text-amber-300" />
              Otak masih kaku? Coba <strong>Pemanasan Otak 60 Detik</strong> dulu sebelum mulai!
            </span>
            <Link
              href="/dashboard/tiu-gym"
              className="font-bold text-amber-300 hover:underline"
            >
              Buka Warm-Up 60 dtk →
            </Link>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex items-center gap-2 text-xs text-[#8C8C9A]">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Masuk sebagai <strong className="text-white">{session.fullName}</strong>
            </div>

            {canStart ? (
              <StartTryoutButton slug={pkg.slug} />
            ) : (
              <Link
                href="/pricing"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#00D2FF]/35 bg-[#00D2FF]/15 px-5 py-3 text-sm font-semibold text-[#7DE2FF] transition-colors hover:bg-[#00D2FF]/25"
              >
                <Lock className="h-4 w-4" />
                Aktifkan Akses Penuh untuk Membuka Paket
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
