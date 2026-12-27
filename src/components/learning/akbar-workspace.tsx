"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  AtSign,
  Award,
  Building2,
  Check,
  Clock,
  Crown,
  Download,
  Loader2,
  MessageCircle,
  Trophy,
} from "lucide-react";
import { siteConfig } from "@/lib/config";
import { AGENCY_PRESETS, findAgencyPresetById } from "@/lib/learning/target-agency";
import type { AkbarEventData } from "@/lib/learning/akbar-store";

interface AkbarWorkspaceProps {
  initialEvent: AkbarEventData;
  userId: string;
  userName: string;
  isPremium: boolean;
  referralCode: string | null;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function buildAkbarCertificateCanvas(params: {
  editionNumber: number;
  participantName: string;
  agencyName: string;
  packageTitle: string;
  scoreTwk: number;
  scoreTiu: number;
  scoreTkp: number;
  totalScore: number;
  passedPg: boolean;
  nationalRank: number | null;
  totalParticipants: number;
  serialCode: string;
}): HTMLCanvasElement {
  const W = 1600;
  const H = 1000;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Luxury dark slate-navy backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#080B14");
  bg.addColorStop(0.5, "#0E1324");
  bg.addColorStop(1, "#120D22");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient gold/cyan glow
  const glow = ctx.createRadialGradient(W / 2, 180, 30, W / 2, 180, 680);
  glow.addColorStop(0, "rgba(251, 191, 36, 0.14)");
  glow.addColorStop(0.5, "rgba(0, 210, 255, 0.08)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Outer Gold Double Border
  drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 30);
  ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
  ctx.lineWidth = 4;
  ctx.stroke();

  drawRoundedRect(ctx, 58, 58, W - 116, H - 116, 22);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = "center";

  // Top Header
  ctx.fillStyle = "#FBBF24";
  ctx.font = "800 22px system-ui, sans-serif";
  ctx.fillText(
    `SERTIFIKAT HASIL RESMI • TRYOUT AKBAR NASIONAL PEKAN #${params.editionNumber}`,
    W / 2,
    132
  );

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 44px system-ui, sans-serif";
  ctx.fillText("TembusASN · Simulasi CAT SKD CPNS 2026–2027", W / 2, 188);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.fillText("Diberikan sebagai apresiasi capaian simulasi CAT BKN kepada:", W / 2, 266);

  // Participant Name
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 62px system-ui, sans-serif";
  ctx.fillText(params.participantName, W / 2, 348);

  ctx.fillStyle = "#7DE2FF";
  ctx.font = "700 26px system-ui, sans-serif";
  ctx.fillText(`Instansi Target: ${params.agencyName}`, W / 2, 398);

  // Status Pill
  const statusText = params.passedPg
    ? params.totalScore >= 420
      ? "LULUS PASSING GRADE • ZONA AMAN 3× FORMASI"
      : "LULUS PASSING GRADE SKD BKN"
    : "PESERTA AKTIF TRYOUT AKBAR SKD";
  ctx.font = "800 22px system-ui, sans-serif";
  const pillW = ctx.measureText(statusText).width + 64;
  drawRoundedRect(ctx, (W - pillW) / 2, 434, pillW, 52, 26);
  ctx.fillStyle = params.passedPg ? "rgba(16, 185, 129, 0.18)" : "rgba(251, 191, 36, 0.16)";
  ctx.fill();
  ctx.strokeStyle = params.passedPg ? "#34D399" : "#FBBF24";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = params.passedPg ? "#6EE7B7" : "#FDE68A";
  ctx.fillText(statusText, W / 2, 468);

  // 4 Score Boxes
  const boxes = [
    { lbl: "TWK (PG 65)", val: `${params.scoreTwk}`, color: "#38BDF8" },
    { lbl: "TIU (PG 80)", val: `${params.scoreTiu}`, color: "#C084FC" },
    { lbl: "TKP (PG 166)", val: `${params.scoreTkp}`, color: "#34D399" },
    { lbl: "TOTAL SKOR SKD", val: `${params.totalScore}/550`, color: "#FBBF24" },
  ];
  const boxW = 300;
  const gap = 26;
  const startX = (W - (boxW * 4 + gap * 3)) / 2;
  boxes.forEach((b, i) => {
    const bx = startX + i * (boxW + gap);
    drawRoundedRect(ctx, bx, 530, boxW, 165, 24);
    ctx.fillStyle = "rgba(11, 12, 18, 0.9)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#94A3B8";
    ctx.font = "700 20px system-ui, sans-serif";
    ctx.fillText(b.lbl, bx + boxW / 2, 580);

    ctx.fillStyle = b.color;
    ctx.font = "900 52px ui-monospace, monospace";
    ctx.fillText(b.val, bx + boxW / 2, 656);
  });

  // Rank & Package Line
  ctx.fillStyle = "#E2E8F0";
  ctx.font = "700 25px system-ui, sans-serif";
  ctx.fillText(
    params.nationalRank
      ? `Peringkat #${params.nationalRank} dari ${params.totalParticipants} Peserta Nasional  •  ${params.packageTitle}`
      : params.packageTitle,
    W / 2,
    760
  );

  // Footer verification
  ctx.textAlign = "left";
  ctx.fillStyle = "#94A3B8";
  ctx.font = "600 19px ui-monospace, monospace";
  ctx.fillText(`No. Sertifikat: ${params.serialCode}`, 106, 875);
  ctx.fillText("Diverifikasi sistem CAT TembusASN (tembusasn.my.id)", 106, 906);

  ctx.textAlign = "right";
  ctx.fillStyle = "#FBBF24";
  ctx.font = "800 24px system-ui, sans-serif";
  ctx.fillText("TembusASN Official", W - 106, 875);
  ctx.fillStyle = "#94A3B8";
  ctx.font = "600 19px system-ui, sans-serif";
  ctx.fillText("KepmenPANRB No. 674/2026 Compliant", W - 106, 906);

  return canvas;
}

export function AkbarWorkspace({
  initialEvent,
  userId,
  userName,
  isPremium,
  referralCode,
}: AkbarWorkspaceProps) {
  const [event, setEvent] = useState<AkbarEventData>(initialEvent);
  const [selectedAgencyId, setSelectedAgencyId] = useState(initialEvent.myAgencyId);
  const [filterScope, setFilterScope] = useState<"national" | "agency">("national");
  const [savingAgency, setSavingAgency] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [downloadingCert, setDownloadingCert] = useState(false);

  const selectedAgency = useMemo(
    () => findAgencyPresetById(selectedAgencyId) ?? AGENCY_PRESETS[0],
    [selectedAgencyId]
  );

  const visibleEntries = useMemo(() => {
    if (filterScope === "national") return event.entries;
    return event.entries.filter((e) => e.agencyId === selectedAgencyId);
  }, [event.entries, filterScope, selectedAgencyId]);

  async function handleSaveAgency(nextAgencyId: string) {
    setSelectedAgencyId(nextAgencyId);
    setSavingAgency(true);
    setSavedNotice(false);
    try {
      const res = await fetch("/api/akbar/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agencyId: nextAgencyId }),
      });
      const data = (await res.json()) as { event?: AkbarEventData };
      if (res.ok && data.event) {
        setEvent(data.event);
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2000);
      }
    } finally {
      setSavingAgency(false);
    }
  }

  function handleDownloadCert() {
    if (!event.myEntry) return;
    setDownloadingCert(true);
    try {
      const serial = `TMB-AKBAR-W${event.editionNumber}-${event.myEntry.attemptId.slice(0, 6).toUpperCase()}`;
      const canvas = buildAkbarCertificateCanvas({
        editionNumber: event.editionNumber,
        participantName: userName,
        agencyName: selectedAgency.name,
        packageTitle: event.packageTitle,
        scoreTwk: event.myEntry.scoreTwk,
        scoreTiu: event.myEntry.scoreTiu,
        scoreTkp: event.myEntry.scoreTkp,
        totalScore: event.myEntry.totalScore,
        passedPg: event.myEntry.passedPg,
        nationalRank: event.nationalRank,
        totalParticipants: event.entries.length,
        serialCode: serial,
      });
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `sertifikat-tryout-akbar-pekan-${event.editionNumber}.png`;
      a.click();
    } finally {
      setDownloadingCert(false);
    }
  }

  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const shareText = event.myEntry
    ? [
        `🏆 Hasil ${event.title} di TembusASN!`,
        `Skor SKD: ${event.myEntry.totalScore}/550 (TWK ${event.myEntry.scoreTwk} · TIU ${event.myEntry.scoreTiu} · TKP ${event.myEntry.scoreTkp})`,
        event.nationalRank ? `Peringkat #${event.nationalRank} Nasional · Target: ${selectedAgency.shortName}` : "",
        `Ikut Tryout Akbar Gratis + Sertifikat di ${baseUrl}/dashboard/akbar${
          referralCode ? `?ref=${referralCode}` : ""
        }`,
      ]
        .filter(Boolean)
        .join("\n")
    : `🏆 Yuk ikut ${event.title} gratis di TembusASN! Ada peringkat per instansi & sertifikat resmi: ${baseUrl}/dashboard/akbar${
        referralCode ? `?ref=${referralCode}` : ""
      }`;

  const threadsHref = `https://www.threads.net/intent/post?text=${encodeURIComponent(shareText)}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      {/* Event Hero Card */}
      <section className="relative overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-br from-[#19150E] via-[#121215] to-[#111524] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-200">
            <Trophy className="h-3.5 w-3.5" />
            EVENT MINGGUAN · GRATIS UNTUK SEMUA
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0B0E] px-3 py-1 font-mono text-xs font-bold text-[#7DE2FF]">
            <Clock className="h-3.5 w-3.5" />
            Penutupan Pekan #{event.editionNumber}: {event.daysLeft} hari lagi
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-black tracking-tight text-white sm:text-3xl">
          {event.title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#A8B0C2] sm:text-sm">
          Paket Event: <strong className="text-white">{event.packageTitle}</strong> · Pilih
          instansi impianmu untuk bersaing di peringkat nasional &amp; peringkat sesama pelamar
          instansi, lalu klaim <strong className="text-amber-200">Sertifikat Resmi PNG</strong>!
        </p>

        {/* Agency Picker + Primary CTA */}
        <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl bg-[#0B0B0E] p-4 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-7">
            <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9A9AA6]">
              <Building2 className="h-3.5 w-3.5 text-[#00D2FF]" />
              Instansi Targetmu di Event Akbar Ini
              {savingAgency && <Loader2 className="h-3 w-3 animate-spin text-[#00D2FF]" />}
              {savedNotice && (
                <span className="inline-flex items-center gap-0.5 text-emerald-300">
                  <Check className="h-3 w-3" /> Tersimpan
                </span>
              )}
            </label>
            <select
              value={selectedAgencyId}
              onChange={(e) => void handleSaveAgency(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/[0.1] bg-[#121215] px-3 py-2.5 text-xs font-semibold text-white focus:border-[#00D2FF]/60 focus:outline-none"
            >
              {AGENCY_PRESETS.map((ag) => (
                <option key={ag.id} value={ag.id}>
                  {ag.name} ({ag.quotaLabel})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-5">
            <Link
              href={`/tryout/${event.packageSlug}`}
              className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl border-b-[3px] border-[#0284C7] bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-3 text-xs font-extrabold text-[#06090F] hover:brightness-110"
            >
              {event.myEntry ? "Ulangi & Perbaiki Skor" : "Ikut Tryout Akbar Sekarang"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Personal Result & Official Certificate Card */}
      {event.myEntry && (
        <section className="rounded-3xl border border-emerald-500/35 bg-[#121215] p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                  Sertifikat Resmi Pekan #{event.editionNumber} Siap Diunduh!
                </span>
                <h2 className="mt-0.5 text-lg font-black text-white">
                  Skor {event.myEntry.totalScore}/550{" "}
                  <span className="font-mono text-xs font-semibold text-[#9A9AA6]">
                    (TWK {event.myEntry.scoreTwk} · TIU {event.myEntry.scoreTiu} · TKP{" "}
                    {event.myEntry.scoreTkp})
                  </span>
                </h2>
                <p className="mt-1 text-xs text-[#A4A8B8]">
                  Peringkat Nasional:{" "}
                  <strong className="text-white">
                    #{event.nationalRank ?? "-"} / {event.entries.length}
                  </strong>
                  {event.agencyRank && (
                    <>
                      {" "}
                      · Peringkat {selectedAgency.shortName}:{" "}
                      <strong className="text-[#7DE2FF]">
                        #{event.agencyRank} / {event.agencyTotalParticipants}
                      </strong>
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={downloadingCert}
                onClick={handleDownloadCert}
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-[#161005] hover:bg-amber-300"
              >
                <Download className="h-3.5 w-3.5" />
                {downloadingCert ? "Membuat..." : "Download Sertifikat PNG"}
              </button>
              <a
                href={threadsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/20 px-4 py-2.5 text-xs font-bold text-purple-200"
              >
                <AtSign className="h-3.5 w-3.5" />
                Threads
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-4 py-2.5 text-xs font-bold text-emerald-300"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WA
              </a>
            </div>
          </div>

          {!isPremium && event.myEntry.totalScore < 420 && (
            <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-[#00D2FF]/25 bg-[#0B0B0E] p-4 sm:flex-row sm:items-center">
              <p className="text-xs text-[#C8D4E4]">
                <Crown className="mr-1 inline h-3.5 w-3.5 text-amber-300" />
                Masih butuh{" "}
                <strong className="text-white">+{420 - event.myEntry.totalScore} poin</strong>{" "}
                menuju Zona Aman 420! Latihan 33 Paket Eksklusif VIP 674/2026 sebelum Akbar pekan
                depan.
              </p>
              <Link
                href="/pricing"
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#00D2FF] px-4 py-2 text-xs font-extrabold text-[#06090F]"
              >
                Buka 33 Paket VIP →
              </Link>
            </div>
          )}
        </section>
      )}

      {/* Agency vs National Leaderboard */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-2xl border border-white/[0.08] bg-[#121215] p-1">
            <button
              type="button"
              onClick={() => setFilterScope("national")}
              className={`rounded-xl px-4 py-2 text-xs font-bold ${
                filterScope === "national" ? "bg-[#00D2FF] text-[#06090F]" : "text-[#9A9AA6]"
              }`}
            >
              Nasional ({event.entries.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterScope("agency")}
              className={`rounded-xl px-4 py-2 text-xs font-bold ${
                filterScope === "agency" ? "bg-[#00D2FF] text-[#06090F]" : "text-[#9A9AA6]"
              }`}
            >
              Pelamar {selectedAgency.shortName}
            </button>
          </div>
          <span className="text-[11px] text-[#8C8C9A]">
            Urutan resmi BKN: Lulus PG → Total → TKP → TIU → TWK
          </span>
        </div>

        {visibleEntries.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/[0.1] bg-[#121215] px-6 py-10 text-center text-xs text-[#8C8C9A]">
            {filterScope === "agency"
              ? `Belum ada peserta Tryout Akbar yang memilih ${selectedAgency.shortName}. Jadilah peringkat #1 di instansi ini!`
              : "Belum ada peserta pada paket Tryout Akbar pekan ini. Ayo jadi yang pertama!"}
          </div>
        ) : (
          <div className="space-y-2">
            {visibleEntries.slice(0, 50).map((row, idx) => (
              <div
                key={`${row.userId}-${row.attemptId}`}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
                  row.userId === userId
                    ? "border-[#00D2FF]/45 bg-[#00D2FF]/[0.08]"
                    : "border-white/[0.07] bg-[#121215]"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="w-7 text-center font-mono text-xs font-black text-[#8C8C9A]">
                    {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-xs font-bold text-white sm:text-sm">
                        {row.displayName}
                      </span>
                      {row.passedPg ? (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold text-emerald-300">
                          PG ✓
                        </span>
                      ) : (
                        <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[9px] font-semibold text-[#8C8C9A]">
                          Proses
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#8C8C9A]">
                      {row.agencyName ?? "Peserta Nasional"} · TWK {row.scoreTwk} · TIU{" "}
                      {row.scoreTiu} · TKP {row.scoreTkp}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-base font-black text-white">
                  {row.totalScore}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
