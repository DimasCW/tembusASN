"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  CloudUpload,
  FileText,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { ManagedPackage } from "@/lib/admin/package-store";

interface PackagesManagerProps {
  initialPackages: ManagedPackage[];
}

export function PackagesManager({ initialPackages }: PackagesManagerProps) {
  const router = useRouter();
  const [packages, setPackages] = useState<ManagedPackage[]>(initialPackages);
  const [showCreate, setShowCreate] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Create form state
  const [title, setTitle] = useState("");
  const [editionYear, setEditionYear] = useState(2026);
  const [category, setCategory] = useState("SKD Reguler");
  const [isFree, setIsFree] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState(100);
  const [pgTwk, setPgTwk] = useState(65);
  const [pgTiu, setPgTiu] = useState(80);
  const [pgTkp, setPgTkp] = useState(166);
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  async function handleCreatePackage(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          edition_year: editionYear,
          category,
          is_free: isFree,
          duration_minutes: durationMinutes,
          pg_twk: pgTwk,
          pg_tiu: pgTiu,
          pg_tkp: pgTkp,
          description,
        }),
      });
      const data = (await res.json()) as { package?: ManagedPackage; error?: string };
      if (!res.ok || !data.package) {
        setFeedback({ type: "err", text: data.error ?? "Gagal membuat paket." });
        setCreating(false);
        return;
      }

      setPackages((prev) => [data.package!, ...prev]);
      setTitle("");
      setDescription("");
      setShowCreate(false);
      setCreating(false);
      setFeedback({
        type: "ok",
        text: `Paket "${data.package.title}" dibuat sebagai Draft. Klik "Kelola Soal" untuk mengimpor soal.`,
      });
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "Koneksi bermasalah saat membuat paket." });
      setCreating(false);
    }
  }

  async function handlePublish(pkg: ManagedPackage) {
    setBusyId(pkg.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/packages/${pkg.id}/publish`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        bundleVersion?: number;
        bundleUrl?: string;
        storage?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setFeedback({ type: "err", text: data.error ?? "Gagal mempublikasikan paket." });
        setBusyId(null);
        return;
      }

      setPackages((prev) =>
        prev.map((item) =>
          item.id === pkg.id
            ? {
                ...item,
                is_published: true,
                bundle_version: data.bundleVersion ?? item.bundle_version + 1,
                r2_bundle_url: data.bundleUrl ?? item.r2_bundle_url,
              }
            : item
        )
      );
      setFeedback({
        type: "ok",
        text: `Paket dipublikasikan! Cache bundle JSON v${data.bundleVersion} tersimpan (${data.storage}).`,
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleFree(pkg: ManagedPackage) {
    setBusyId(pkg.id);
    try {
      const res = await fetch(`/api/admin/packages/${pkg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_free: !pkg.is_free }),
      });
      if (res.ok) {
        setPackages((prev) =>
          prev.map((item) =>
            item.id === pkg.id ? { ...item, is_free: !pkg.is_free } : item
          )
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(pkg: ManagedPackage) {
    setBusyId(pkg.id);
    try {
      const res = await fetch(`/api/admin/packages/${pkg.id}`, { method: "DELETE" });
      if (res.ok) {
        setPackages((prev) => prev.filter((item) => item.id !== pkg.id));
        setFeedback({ type: "ok", text: `Paket "${pkg.title}" dihapus.` });
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#A78BFA]">
            Manajemen Bank Soal
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            Paket Tryout Multi-Edisi
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA6]">
            Tambahkan paket untuk CPNS 2026, 2027, dan periode mendatang, lalu import soal
            massal &amp; publikasikan bundle R2.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="btn-glow inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2.5 text-xs font-semibold text-[#06090F] sm:self-auto"
        >
          {showCreate ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showCreate ? "Tutup Form" : "Buat Paket Baru"}
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs ${
            feedback.type === "ok"
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/35 bg-rose-500/10 text-rose-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Create Package Form */}
      {showCreate && (
        <form
          onSubmit={handleCreatePackage}
          className="rounded-2xl border border-[#00D2FF]/30 bg-[#121215] p-6"
        >
          <h2 className="text-base font-bold text-white">Buat Paket Tryout SKD Baru</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">
                Judul Paket
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Tryout SKD CPNS 2027 — Paket 02 (HOTS)"
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00D2FF]/50"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">
                Edisi Tahun CPNS
              </label>
              <input
                type="number"
                min={2024}
                max={2040}
                required
                value={editionYear}
                onChange={(e) => setEditionYear(Number(e.target.value))}
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00D2FF]/50"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00D2FF]/50"
              >
                <option value="SKD Reguler">SKD Reguler</option>
                <option value="SKD HOTS">SKD HOTS</option>
                <option value="Tryout Akbar">Tryout Akbar</option>
                <option value="Prediksi">Prediksi</option>
                <option value="Arsip Edisi">Arsip Edisi</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">
                Durasi (Menit)
              </label>
              <input
                type="number"
                min={5}
                max={240}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00D2FF]/50"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">PG TWK</label>
              <input
                type="number"
                value={pgTwk}
                onChange={(e) => setPgTwk(Number(e.target.value))}
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00D2FF]/50"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">PG TIU</label>
              <input
                type="number"
                value={pgTiu}
                onChange={(e) => setPgTiu(Number(e.target.value))}
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00D2FF]/50"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">PG TKP</label>
              <input
                type="number"
                value={pgTkp}
                onChange={(e) => setPgTkp(Number(e.target.value))}
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00D2FF]/50"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">
                Deskripsi Singkat
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Penjelasan fokus materi paket ini..."
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00D2FF]/50"
              />
            </div>

            <div className="flex items-end">
              <label className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 text-xs font-medium text-white">
                <input
                  type="checkbox"
                  checked={isFree}
                  onChange={(e) => setIsFree(e.target.checked)}
                  className="h-4 w-4 accent-[#00D2FF]"
                />
                Jadikan Paket Gratis
              </label>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-xl border border-white/[0.1] px-4 py-2 text-xs font-semibold text-[#C8C8D4]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={creating}
              className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2 text-xs font-semibold text-[#06090F] disabled:opacity-60"
            >
              {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Simpan Paket Draft
            </button>
          </div>
        </form>
      )}

      {/* Packages Table */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-[#0E0E12] text-[11px] uppercase tracking-wider text-[#787886]">
              <tr>
                <th className="px-5 py-3.5">Paket &amp; Edisi</th>
                <th className="px-4 py-3.5">Akses</th>
                <th className="px-4 py-3.5">Soal</th>
                <th className="px-4 py-3.5">Status Publish</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {packages.map((pkg) => {
                const isBusy = busyId === pkg.id;
                return (
                  <tr key={pkg.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-[#00D2FF]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#7DE2FF]">
                          CPNS {pkg.edition_year}
                        </span>
                        <span className="font-semibold text-white">{pkg.title}</span>
                      </div>
                      <div className="mt-1 text-[11px] text-[#7A7A88]">
                        {pkg.category} • {pkg.duration_minutes} menit • PG {pkg.pg_twk}/{pkg.pg_tiu}/
                        {pkg.pg_tkp}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleFree(pkg)}
                        title="Klik untuk ubah Gratis / Lanjutan"
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                          pkg.is_free
                            ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                            : "border-amber-400/35 bg-amber-500/15 text-amber-200"
                        }`}
                      >
                        {pkg.is_free ? "Gratis" : "VIP Berlangganan"}
                      </button>
                    </td>

                    <td className="px-4 py-4 font-mono font-semibold text-white">
                      {pkg.total_questions || pkg.questions.length} soal
                    </td>

                    <td className="px-4 py-4">
                      {pkg.is_published ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Published (v{pkg.bundle_version})
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                          Draft
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/packages/${pkg.id}/questions`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 font-semibold text-white transition-colors hover:border-[#00D2FF]/40 hover:text-[#7DE2FF]"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Kelola Soal
                        </Link>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handlePublish(pkg)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#00D2FF]/35 bg-[#00D2FF]/15 px-3 py-1.5 font-semibold text-[#7DE2FF] transition-colors hover:bg-[#00D2FF]/25 disabled:opacity-50"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CloudUpload className="h-3.5 w-3.5" />
                          )}
                          Publish
                        </button>

                        {!pkg.is_seed && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDelete(pkg)}
                            title="Hapus paket"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-[#8C8C9A] hover:border-rose-500/40 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
