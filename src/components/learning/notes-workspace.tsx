"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Check,
  Edit3,
  Search,
  StickyNote,
  Trash2,
} from "lucide-react";
import { FocusAudioToggle } from "@/components/learning/focus-audio-toggle";
import {
  loadSavedNotes,
  removeSavedNote,
  upsertSavedNote,
  type SavedNoteItem,
} from "@/lib/learning/notes-client";
import type { SubtestType } from "@/lib/types/database";

export function NotesWorkspace() {
  const [notesMap, setNotesMap] = useState<Record<string, SavedNoteItem>>(() =>
    loadSavedNotes()
  );
  const [subtestFilter, setSubtestFilter] = useState<"ALL" | SubtestType>("ALL");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");

  const allNotes = useMemo(
    () =>
      Object.values(notesMap).sort((a, b) =>
        b.updatedAt.localeCompare(a.updatedAt)
      ),
    [notesMap]
  );

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allNotes.filter((item) => {
      if (subtestFilter !== "ALL" && item.subtest !== subtestFilter) return false;
      if (!q) return true;
      return (
        item.topic.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q) ||
        item.questionPreview.toLowerCase().includes(q)
      );
    });
  }, [allNotes, subtestFilter, query]);

  const countsBySubtest = useMemo(() => {
    const c: Record<SubtestType, number> = { TWK: 0, TIU: 0, TKP: 0 };
    for (const n of allNotes) {
      c[n.subtest]++;
    }
    return c;
  }, [allNotes]);

  function startEdit(item: SavedNoteItem) {
    setEditingId(item.questionId);
    setEditDraft(item.note);
  }

  function saveEdit(item: SavedNoteItem) {
    const updated = upsertSavedNote({
      ...item,
      note: editDraft.trim() || item.note,
      updatedAt: new Date().toISOString(),
    });
    setNotesMap(updated);
    setEditingId(null);
  }

  function handleDelete(questionId: string) {
    setNotesMap(removeSavedNote(questionId));
    if (editingId === questionId) setEditingId(null);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-amber-300">
            Catatan Pribadi &amp; Bookmark H-3 Ujian
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Catatan &amp; Soal Tersimpan
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA6]">
            Kumpulan soal yang kamu tandai beserta catatan singkat versimu sendiri — praktis
            dibaca ulang H-3 sebelum tes SKD agar tidak gugup.
          </p>
        </div>

        <FocusAudioToggle compact />
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#121215] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "TWK", "TIU", "TKP"] as const).map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubtestFilter(sub)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                subtestFilter === sub
                  ? "border-amber-400/45 bg-amber-500/15 text-amber-200"
                  : "border-white/[0.08] bg-[#0B0B0E] text-[#9A9AA6] hover:text-white"
              }`}
            >
              {sub === "ALL"
                ? `Semua (${allNotes.length})`
                : `${sub} (${countsBySubtest[sub]})`}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#787886]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari topik atau catatan..."
            className="w-full rounded-xl border border-white/[0.08] bg-[#0B0B0E] py-2 pr-3 pl-8 text-xs text-white placeholder:text-[#6E6E80] focus:border-[#00D2FF]/50 focus:outline-none"
          />
        </div>
      </div>

      {/* Empty State or List */}
      {filteredNotes.length === 0 ? (
        <div className="rounded-3xl border border-white/[0.08] bg-[#121215] p-8 text-center sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
            <Bookmark className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-bold text-white">
            {allNotes.length === 0
              ? "Belum ada soal atau catatan tersimpan"
              : "Tidak ada catatan yang cocok dengan pencarianmu"}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#9A9AA6]">
            {allNotes.length === 0
              ? "Saat membaca pembahasan Tryout atau Mode Drilling, klik tombol 'Simpan Soal & Tulis Catatan H-3' agar rumus/jebakan pentingnya terkumpul rapi di sini."
              : "Coba ubah filter subtes atau kata kunci pencarianmu."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/dashboard/drilling"
              className="btn-glow inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2.5 text-xs font-bold text-[#06090F]"
            >
              Latihan Mode Drilling
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/dashboard/history"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/[0.08]"
            >
              Buka Riwayat Pembahasan
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredNotes.map((item) => {
            const isEditing = editingId === item.questionId;
            return (
              <article
                key={item.questionId}
                className="rounded-2xl border border-white/[0.08] bg-[#121216] p-5 transition-colors hover:border-white/[0.14]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-md bg-[#00D2FF]/15 px-2 py-0.5 font-mono font-bold text-[#7DE2FF]">
                      {item.subtest}
                    </span>
                    <span className="font-semibold text-white">{item.topic}</span>
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                      Kunci: {item.bestKey}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/[0.09] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-[#C8C8D4] hover:text-white"
                    >
                      <Edit3 className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.questionId)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3 w-3" />
                      Hapus
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#B4B4C2]">
                  {item.questionPreview}
                  {item.questionPreview.length >= 220 ? "…" : ""}
                </p>

                {isEditing ? (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      className="flex-1 rounded-xl border border-amber-400/40 bg-[#0B0B0E] px-3 py-2 text-xs text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => saveEdit(item)}
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-[#1A1204]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Simpan
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-500/[0.08] px-3.5 py-2.5 text-xs text-amber-100">
                    <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                    <span className="leading-relaxed">{item.note}</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
