"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CloudUpload,
  Download,
  FileSpreadsheet,
  ImagePlus,
  Loader2,
  PlusCircle,
  Trash2,
  Upload,
} from "lucide-react";
import type { ManagedPackage } from "@/lib/admin/package-store";
import {
  CSV_TEMPLATE_SAMPLE,
  JSON_TEMPLATE_SAMPLE,
} from "@/lib/admin/import-parser";
import { parseExplanation } from "@/lib/exam/explanation-parser";
import type { FullQuestion, OptionKey, SubtestType } from "@/lib/types/database";

interface QuestionManagerProps {
  pkg: ManagedPackage;
}

export function QuestionManager({ pkg }: QuestionManagerProps) {
  const router = useRouter();
  const [questions, setQuestions] = useState<FullQuestion[]>(pkg.questions);
  const [activeTab, setActiveTab] = useState<"list" | "import" | "manual">("list");
  const [subtestFilter, setSubtestFilter] = useState<"ALL" | SubtestType>("ALL");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [publishing, setPublishing] = useState(false);

  // Import state
  const [importFormat, setImportFormat] = useState<"csv" | "json">("csv");
  const [importMode, setImportMode] = useState<"append" | "replace">("append");
  const [importText, setImportText] = useState("");
  const [importing, setImporting] = useState(false);

  // Manual form state
  const [subtest, setSubtest] = useState<SubtestType>("TWK");
  const [topic, setTopic] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [options, setOptions] = useState<Record<OptionKey, string>>({
    A: "",
    B: "",
    C: "",
    D: "",
    E: "",
  });
  const [correctOption, setCorrectOption] = useState<OptionKey>("A");
  const [tkpPoints, setTkpPoints] = useState<Record<OptionKey, number>>({
    A: 5,
    B: 4,
    C: 3,
    D: 2,
    E: 1,
  });
  const [explanation, setExplanation] = useState("");
  const [savingSingle, setSavingSingle] = useState(false);

  const twkCount = questions.filter((q) => q.subtest === "TWK").length;
  const tiuCount = questions.filter((q) => q.subtest === "TIU").length;
  const tkpCount = questions.filter((q) => q.subtest === "TKP").length;
  const filteredList = questions.filter(
    (q) => subtestFilter === "ALL" || q.subtest === subtestFilter
  );

  function downloadTemplate(kind: "csv" | "json") {
    const content = kind === "csv" ? CSV_TEMPLATE_SAMPLE : JSON_TEMPLATE_SAMPLE;
    const blob = new Blob([content], {
      type: kind === "csv" ? "text/csv;charset=utf-8;" : "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `template-soal-skd.${kind}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.name.toLowerCase().endsWith(".json")) setImportFormat("json");
    else setImportFormat("csv");
    const text = await file.text();
    setImportText(text);
  }

  async function handleBulkImport(e: React.FormEvent) {
    e.preventDefault();
    setImporting(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/packages/${pkg.id}/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          format: importFormat,
          mode: importMode,
          content: importText,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        addedCount?: number;
        totalQuestions?: number;
        error?: string;
        details?: string[];
      };

      if (!res.ok || !data.ok) {
        setFeedback({
          type: "err",
          text:
            data.details?.slice(0, 3).join(" | ") ??
            data.error ??
            "Gagal mengimpor soal.",
        });
        setImporting(false);
        return;
      }

      setImportText("");
      setFeedback({
        type: "ok",
        text: `Berhasil mengimpor ${data.addedCount} soal (total sekarang ${data.totalQuestions} soal).`,
      });
      setActiveTab("list");
      router.refresh();
      // Reload fresh questions list via admin endpoint
      const pkgRes = await fetch("/api/admin/packages");
      const pkgData = (await pkgRes.json()) as { packages?: ManagedPackage[] };
      const fresh = pkgData.packages?.find((p) => p.id === pkg.id);
      if (fresh) setQuestions(fresh.questions);
    } finally {
      setImporting(false);
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setFeedback(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; storage?: string; error?: string };
      if (!res.ok || !data.url) {
        setFeedback({ type: "err", text: data.error ?? "Upload gambar gagal." });
        return;
      }
      setImageUrl(data.url);
      setFeedback({
        type: "ok",
        text: `Gambar berhasil diunggah (${
          data.storage === "r2"
            ? "Cloudflare R2"
            : data.storage === "supabase"
              ? "Supabase Storage"
              : "Lokal"
        }): ${data.url}`,
      });
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleManualAdd(e: React.FormEvent) {
    e.preventDefault();
    setSavingSingle(true);
    setFeedback(null);

    const answerKey: Record<OptionKey, number> =
      subtest === "TKP"
        ? tkpPoints
        : {
            A: correctOption === "A" ? 5 : 0,
            B: correctOption === "B" ? 5 : 0,
            C: correctOption === "C" ? 5 : 0,
            D: correctOption === "D" ? 5 : 0,
            E: correctOption === "E" ? 5 : 0,
          };

    try {
      const res = await fetch(`/api/admin/packages/${pkg.id}/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          format: "single",
          question: {
            subtest,
            topic: topic.trim(),
            question_text: questionText.trim(),
            image_url: imageUrl.trim() || null,
            options: (["A", "B", "C", "D", "E"] as OptionKey[]).map((key) => ({
              key,
              text: options[key].trim(),
            })),
            answer_key: answerKey,
            explanation: explanation.trim(),
          },
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFeedback({ type: "err", text: data.error ?? "Gagal menambah soal." });
        return;
      }

      setTopic("");
      setQuestionText("");
      setImageUrl("");
      setOptions({ A: "", B: "", C: "", D: "", E: "" });
      setExplanation("");
      setFeedback({ type: "ok", text: "Soal baru berhasil ditambahkan ke paket." });
      setActiveTab("list");
      router.refresh();
      const pkgRes = await fetch("/api/admin/packages");
      const pkgData = (await pkgRes.json()) as { packages?: ManagedPackage[] };
      const fresh = pkgData.packages?.find((p) => p.id === pkg.id);
      if (fresh) setQuestions(fresh.questions);
    } finally {
      setSavingSingle(false);
    }
  }

  async function handleDeleteQuestion(qId: string) {
    const res = await fetch(`/api/admin/packages/${pkg.id}/questions/${qId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setQuestions((prev) =>
        prev.filter((q) => q.id !== qId).map((q, i) => ({ ...q, order_number: i + 1 }))
      );
      router.refresh();
    }
  }

  async function handlePublishNow() {
    setPublishing(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/packages/${pkg.id}/publish`, { method: "POST" });
      const data = (await res.json()) as {
        ok?: boolean;
        bundleVersion?: number;
        storage?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setFeedback({ type: "err", text: data.error ?? "Gagal publish paket." });
        return;
      }
      setFeedback({
        type: "ok",
        text: `Paket berhasil dipublikasikan! Bundle JSON publik v${data.bundleVersion} (${data.storage}) siap diakses 1.000+ peserta.`,
      });
      router.refresh();
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Publish Action */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/admin/packages"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C8C9A] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Daftar Paket
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-white">{pkg.title}</h1>
          <p className="mt-1 text-xs text-[#9A9AA6]">
            CPNS {pkg.edition_year} • {pkg.category} • {pkg.duration_minutes} menit •{" "}
            {pkg.is_free ? "Gratis" : "Paket Lanjutan"}
          </p>
        </div>

        <button
          type="button"
          disabled={publishing || questions.length === 0}
          onClick={() => void handlePublishNow()}
          className="btn-glow inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2.5 text-xs font-semibold text-[#06090F] disabled:opacity-50 sm:self-auto"
        >
          {publishing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CloudUpload className="h-4 w-4" />
          )}
          Publish &amp; Generate Bundle R2
        </button>
      </div>

      {/* Live SKD Composition Validator */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "TWK", count: twkCount, target: 30, tone: "text-[#7DE2FF]" },
          { label: "TIU", count: tiuCount, target: 35, tone: "text-[#C4B5FD]" },
          { label: "TKP", count: tkpCount, target: 45, tone: "text-emerald-300" },
          { label: "Total Soal", count: questions.length, target: 110, tone: "text-white" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-white/[0.08] bg-[#121215] px-4 py-3"
          >
            <div className="flex items-center justify-between text-[11px] text-[#8C8C9A]">
              <span>{item.label}</span>
              <span>Standar: {item.target}</span>
            </div>
            <div className={`mt-1 font-mono text-xl font-bold ${item.tone}`}>{item.count}</div>
          </div>
        ))}
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${
            feedback.type === "ok"
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/35 bg-rose-500/10 text-rose-200"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Workspace Tabs */}
      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-white/[0.08] bg-[#121215] p-1 text-xs">
        {[
          { id: "list", label: `Daftar Soal (${questions.length})`, icon: FileSpreadsheet },
          { id: "import", label: "Import Massal (CSV / JSON)", icon: Upload },
          { id: "manual", label: "Tambah Manual + Gambar R2", icon: PlusCircle },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as "list" | "import" | "manual")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition-colors ${
                activeTab === tab.id
                  ? "bg-[#00D2FF]/15 text-[#7DE2FF]"
                  : "text-[#9A9AA6] hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: QUESTION LIST */}
      {activeTab === "list" && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 text-xs">
            {(["ALL", "TWK", "TIU", "TKP"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setSubtestFilter(f)}
                className={`rounded-lg border px-3 py-1.5 font-semibold ${
                  subtestFilter === f
                    ? "border-[#00D2FF]/40 bg-[#00D2FF]/15 text-[#7DE2FF]"
                    : "border-white/[0.08] bg-[#121215] text-[#8C8C9A]"
                }`}
              >
                {f === "ALL" ? "Semua Subtes" : f}
              </button>
            ))}
          </div>

          {filteredList.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-12 text-center">
              <p className="text-sm font-semibold text-white">Belum ada soal di paket ini</p>
              <p className="mt-1 text-xs text-[#8C8C9A]">
                Gunakan tab Import Massal (CSV/JSON) atau Tambah Manual untuk mulai mengisi
                soal.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredList.map((q) => {
                const maxPt = Math.max(...Object.values(q.answer_key));
                const bestKey = Object.entries(q.answer_key).find(
                  ([, pt]) => pt === maxPt
                )?.[0];

                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-[#00D2FF]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#7DE2FF]">
                          #{q.order_number}
                        </span>
                        <span className="rounded bg-white/[0.07] px-2 py-0.5 text-xs font-semibold text-white">
                          {q.subtest}
                        </span>
                        <span className="text-xs text-[#9A9AA6]">{q.topic}</span>
                        <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                          Kunci: {bestKey} ({maxPt} pt)
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleDeleteQuestion(q.id)}
                        className="rounded-lg p-1.5 text-[#7A7A88] hover:bg-rose-500/10 hover:text-rose-300"
                        title="Hapus soal"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {q.image_url && (
                      <div className="mt-3 rounded-xl border border-white/[0.07] bg-[#0B0B0E] p-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={q.image_url}
                          alt={`Soal ${q.order_number}`}
                          className="max-h-36 rounded object-contain"
                        />
                      </div>
                    )}

                    <p className="mt-3 whitespace-pre-line text-sm text-[#EAEAF2]">
                      {q.question_text}
                    </p>
                    {q.options.some((o) => Boolean(o.image_url)) && (
                      <div className="mt-3 grid grid-cols-5 gap-2">
                        {q.options.map((o) => (
                          <div
                            key={o.key}
                            className={`rounded-lg border p-1.5 text-center ${
                              o.key === bestKey
                                ? "border-emerald-500/50 bg-emerald-500/10"
                                : "border-white/[0.08] bg-[#0B0B0E]"
                            }`}
                          >
                            <div className="mb-1 font-mono text-[10px] font-bold text-[#9A9AA6]">
                              {o.key}
                            </div>
                            {o.image_url && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={o.image_url}
                                alt={`Opsi ${o.key}`}
                                className="mx-auto aspect-square w-full rounded object-contain"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    {(() => {
                      const parsed = parseExplanation(q.explanation);
                      return (
                        <div className="mt-2.5 space-y-1 text-xs text-[#8E8E9E]">
                          <p className="line-clamp-3">
                            <strong className="text-[#7DE2FF]">Pembahasan:</strong>{" "}
                            {parsed.plainText}
                          </p>
                          {(parsed.media.imageUrl || parsed.media.videoUrl) && (
                            <div className="flex flex-wrap gap-2 pt-1 text-[10.5px]">
                              {parsed.media.imageUrl && (
                                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                                  + Diagram Pembahasan
                                </span>
                              )}
                              {parsed.media.videoUrl && (
                                <span className="rounded bg-rose-500/15 px-2 py-0.5 text-rose-300">
                                  + Video YouTube ({parsed.media.videoChannel ?? "Verified"})
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: BULK IMPORT (CSV / JSON) */}
      {activeTab === "import" && (
        <form
          onSubmit={handleBulkImport}
          className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#121215] p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white">Import Soal Massal (CSV / JSON)</h2>
              <p className="mt-0.5 text-xs text-[#9A9AA6]">
                Siapkan 110 soal di Excel/Google Sheets lalu ekspor ke CSV, atau tempel JSON di
                bawah.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => downloadTemplate("csv")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.08]"
              >
                <Download className="h-3.5 w-3.5 text-[#00D2FF]" />
                Template CSV
              </button>
              <button
                type="button"
                onClick={() => downloadTemplate("json")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.08]"
              >
                <Download className="h-3.5 w-3.5 text-[#A78BFA]" />
                Template JSON
              </button>
              <button
                type="button"
                onClick={() => {
                  setImportFormat("csv");
                  setImportText(CSV_TEMPLATE_SAMPLE);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#00D2FF]/30 bg-[#00D2FF]/10 px-3 py-1.5 text-xs font-semibold text-[#7DE2FF]"
              >
                Isi Contoh 3 Soal CSV
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">
                Format Data
              </label>
              <select
                value={importFormat}
                onChange={(e) => setImportFormat(e.target.value as "csv" | "json")}
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3 py-2.5 text-xs text-white"
              >
                <option value="csv">CSV (Excel / Google Sheets)</option>
                <option value="json">JSON Array</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">
                Mode Import
              </label>
              <select
                value={importMode}
                onChange={(e) => setImportMode(e.target.value as "append" | "replace")}
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3 py-2.5 text-xs text-white"
              >
                <option value="append">Tambahkan ke akhir daftar</option>
                <option value="replace">Ganti seluruh soal paket ini</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">
                Atau Pilih File (.csv / .json)
              </label>
              <input
                type="file"
                accept=".csv,.json,text/csv,application/json"
                onChange={handleFileSelect}
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3 py-2 text-xs text-[#C8C8D4] file:mr-2 file:rounded-md file:border-0 file:bg-[#00D2FF]/15 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#7DE2FF]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">
              Konten {importFormat.toUpperCase()}
            </label>
            <textarea
              required
              rows={9}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={
                importFormat === "csv"
                  ? "Tempel baris CSV di sini atau klik 'Isi Contoh 3 Soal CSV'..."
                  : "Tempel array JSON soal di sini..."
              }
              className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] p-3.5 font-mono text-xs text-white outline-none focus:border-[#00D2FF]/50"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={importing || !importText.trim()}
              className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-semibold text-[#06090F] disabled:opacity-50"
            >
              {importing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Proses Import Soal
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: MANUAL ADD + R2 IMAGE UPLOAD */}
      {activeTab === "manual" && (
        <form
          onSubmit={handleManualAdd}
          className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#121215] p-6"
        >
          <h2 className="text-base font-bold text-white">Tambah 1 Soal Manual</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">Subtes</label>
              <select
                value={subtest}
                onChange={(e) => setSubtest(e.target.value as SubtestType)}
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3 py-2.5 text-sm text-white"
              >
                <option value="TWK">TWK (+5 / 0)</option>
                <option value="TIU">TIU (+5 / 0)</option>
                <option value="TKP">TKP (Skala 1–5)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">
                Topik / Sub-Materi
              </label>
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Contoh: Figural • Rotasi Pola / Pilar Negara / Pelayanan Publik"
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00D2FF]/50"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">
              Gambar Soal Opsional (TIU Figural — Cloudflare R2)
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#00D2FF]/30 bg-[#00D2FF]/10 px-4 py-2.5 text-xs font-semibold text-[#7DE2FF] hover:bg-[#00D2FF]/20">
                {uploadingImage ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="h-4 w-4" />
                )}
                Unggah Gambar (WebP/PNG/JPG)
                <input
                  type="file"
                  accept="image/webp,image/png,image/jpeg,image/svg+xml"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Atau tempel URL gambar R2..."
                className="flex-1 rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#00D2FF]/50"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">
              Pertanyaan
            </label>
            <textarea
              required
              rows={3}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] p-3.5 text-sm text-white outline-none focus:border-[#00D2FF]/50"
            />
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-[#B4B4C2]">
              Pilihan Jawaban (A–E) {subtest === "TKP" && "& Bobot Poin 1–5"}
            </label>
            {(["A", "B", "C", "D", "E"] as OptionKey[]).map((key) => (
              <div key={key} className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.1] bg-[#0B0B0E] font-mono text-xs font-bold text-[#7DE2FF]">
                  {key}
                </span>
                <input
                  type="text"
                  required
                  value={options[key]}
                  onChange={(e) =>
                    setOptions((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  placeholder={`Teks pilihan ${key}`}
                  className="flex-1 rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2 text-xs text-white outline-none focus:border-[#00D2FF]/50"
                />
                {subtest === "TKP" && (
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={tkpPoints[key]}
                    onChange={(e) =>
                      setTkpPoints((prev) => ({
                        ...prev,
                        [key]: Number(e.target.value),
                      }))
                    }
                    className="w-16 rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-2.5 py-2 text-center font-mono text-xs text-emerald-300"
                    title={`Bobot poin TKP opsi ${key}`}
                  />
                )}
              </div>
            ))}
          </div>

          {subtest !== "TKP" && (
            <div className="max-w-xs">
              <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">
                Kunci Jawaban Benar (+5 Poin)
              </label>
              <select
                value={correctOption}
                onChange={(e) => setCorrectOption(e.target.value as OptionKey)}
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3 py-2.5 text-sm text-white"
              >
                {(["A", "B", "C", "D", "E"] as OptionKey[]).map((k) => (
                  <option key={k} value={k}>
                    Opsi {k}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">
              Pembahasan Lengkap (Khusus Akun Premium)
            </label>
            <textarea
              required
              rows={3}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] p-3.5 text-sm text-white outline-none focus:border-[#00D2FF]/50"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSingle}
              className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-semibold text-[#06090F] disabled:opacity-50"
            >
              {savingSingle && <Loader2 className="h-4 w-4 animate-spin" />}
              Simpan Soal
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
