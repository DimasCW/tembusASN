"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  AtSign,
  Building2,
  CheckCircle2,
  Crown,
  Download,
  Lock,
  MessageCircle,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { siteConfig } from "@/lib/config";
import { AGENCY_PRESETS } from "@/lib/learning/target-agency";
import {
  calculateSkbPrediction,
  type PsychometricWrappedReport,
} from "@/lib/learning/psychometric-calc";

interface PredictorWrappedWorkspaceProps {
  report: PsychometricWrappedReport;
  userName: string;
  isLoggedIn: boolean;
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

function buildWrappedCanvas(params: {
  userName: string;
  agencyShort: string;
  probabilityPct: number;
  statusLabel: string;
  totalScore: number;
  twk: number;
  tiu: number;
  tkp: number;
  archetypeEmoji: string;
  archetypeTitle: string;
  archetypeTagline: string;
  superpower: string;
  primaryDiseaseTitle: string;
  primaryDiseaseMetric: string;
  referralCode: string | null;
}): HTMLCanvasElement {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#080A12");
  bg.addColorStop(0.5, "#0F1020");
  bg.addColorStop(1, "#160D26");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const g1 = ctx.createRadialGradient(220, 320, 20, 220, 320, 520);
  g1.addColorStop(0, "rgba(0, 210, 255, 0.24)");
  g1.addColorStop(1, "rgba(0, 210, 255, 0)");
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);

  const g2 = ctx.createRadialGradient(860, 1480, 20, 860, 1480, 560);
  g2.addColorStop(0, "rgba(168, 85, 247, 0.28)");
  g2.addColorStop(1, "rgba(168, 85, 247, 0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  // Header Brand
  ctx.textAlign = "center";
  ctx.font = "800 32px system-ui, sans-serif";
  ctx.fillStyle = "#7DE2FF";
  ctx.fillText("TEMBUSASN · RAPOR PEJUANG CPNS 2027", W / 2, 140);

  // Main Card
  drawRoundedRect(ctx, 72, 200, W - 144, 1380, 44);
  ctx.fillStyle = "rgba(18, 18, 25, 0.94)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Archetype Emoji & Title
  ctx.font = "800 120px system-ui, sans-serif";
  ctx.fillText(params.archetypeEmoji, W / 2, 365);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "700 26px system-ui, sans-serif";
  ctx.fillText("TIPE PEJUANG SKD-MU", W / 2, 430);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 56px system-ui, sans-serif";
  ctx.fillText(params.archetypeTitle, W / 2, 502);

  ctx.fillStyle = "#CBD5E1";
  ctx.font = "600 26px system-ui, sans-serif";
  const shortTag =
    params.archetypeTagline.length > 56
      ? `${params.archetypeTagline.slice(0, 55)}…`
      : params.archetypeTagline;
  ctx.fillText(shortTag, W / 2, 556);

  // Probability Big Box
  drawRoundedRect(ctx, 130, 616, W - 260, 320, 34);
  const pGrad = ctx.createLinearGradient(130, 616, W - 130, 936);
  pGrad.addColorStop(0, "rgba(0, 210, 255, 0.14)");
  pGrad.addColorStop(1, "rgba(16, 185, 129, 0.14)");
  ctx.fillStyle = pGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 210, 255, 0.4)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#7DE2FF";
  ctx.font = "700 26px system-ui, sans-serif";
  ctx.fillText(`PELUANG TEMBUS SKB · ${params.agencyShort.toUpperCase()}`, W / 2, 680);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 148px ui-monospace, monospace";
  ctx.fillText(`${params.probabilityPct}%`, W / 2, 830);

  ctx.fillStyle = "#6EE7B7";
  ctx.font = "700 28px system-ui, sans-serif";
  ctx.fillText(
    `${params.statusLabel} • Skor ${params.totalScore} (TWK ${params.twk} · TIU ${params.tiu} · TKP ${params.tkp})`,
    W / 2,
    896
  );

  // Superpower & Disease Cards
  drawRoundedRect(ctx, 130, 984, W - 260, 175, 26);
  ctx.fillStyle = "#0B0C12";
  ctx.fill();
  ctx.strokeStyle = "rgba(52, 211, 153, 0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#6EE7B7";
  ctx.font = "800 24px system-ui, sans-serif";
  ctx.fillText("⚡ KEKUATAN UTAMA", 172, 1042);
  ctx.fillStyle = "#F1F5F9";
  ctx.font = "600 27px system-ui, sans-serif";
  ctx.fillText(
    params.superpower.length > 48 ? `${params.superpower.slice(0, 47)}…` : params.superpower,
    172,
    1104
  );

  drawRoundedRect(ctx, 130, 1190, W - 260, 195, 26);
  ctx.fillStyle = "#0B0C12";
  ctx.fill();
  ctx.strokeStyle = "rgba(251, 191, 36, 0.4)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#FBBF24";
  ctx.font = "800 24px system-ui, sans-serif";
  ctx.fillText("🔍 PENYAKIT UJIAN TERDETEKSI", 172, 1248);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 30px system-ui, sans-serif";
  ctx.fillText(params.primaryDiseaseTitle, 172, 1298);
  ctx.fillStyle = "#CBD5E1";
  ctx.font = "600 24px system-ui, sans-serif";
  ctx.fillText(
    params.primaryDiseaseMetric.length > 52
      ? `${params.primaryDiseaseMetric.slice(0, 51)}…`
      : params.primaryDiseaseMetric,
    172,
    1346
  );

  ctx.textAlign = "center";
  ctx.fillStyle = "#94A3B8";
  ctx.font = "600 26px system-ui, sans-serif";
  ctx.fillText(`Pejuang: ${params.userName}`, W / 2, 1480);

  // Footer CTA
  drawRoundedRect(ctx, 72, 1624, W - 144, 200, 34);
  ctx.fillStyle = "rgba(0, 210, 255, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 210, 255, 0.45)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 34px system-ui, sans-serif";
  ctx.fillText("Cek Tipe Pejuang & Peluang SKB-mu Gratis!", W / 2, 1690);

  ctx.fillStyle = "#7DE2FF";
  ctx.font = "800 38px ui-monospace, monospace";
  ctx.fillText(
    params.referralCode
      ? `tembusasn.my.id/prediktor?ref=${params.referralCode}`
      : "tembusasn.my.id/prediktor",
    W / 2,
    1748
  );

  ctx.fillStyle = "#6EE7B7";
  ctx.font = "700 24px system-ui, sans-serif";
  ctx.fillText(
    params.referralCode
      ? `Kode Diskon Rp 5rb–10rb: ${params.referralCode} • 63 Paket SKD 674/2026`
      : "24 Instansi Resmi 2026–2027 • 63 Paket SKD + Arena By-1 Ranked",
    W / 2,
    1794
  );

  return canvas;
}

export function PredictorWrappedWorkspace({
  report,
  userName,
  isLoggedIn,
  isPremium,
  referralCode,
}: PredictorWrappedWorkspaceProps) {
  const [agencyId, setAgencyId] = useState(AGENCY_PRESETS[0]?.id ?? "kemenhut");
  const [twk, setTwk] = useState(report.bestScores.twk);
  const [tiu, setTiu] = useState(report.bestScores.tiu);
  const [tkp, setTkp] = useState(report.bestScores.tkp);
  const [downloading, setDownloading] = useState(false);

  const prediction = useMemo(
    () => calculateSkbPrediction({ agencyId, twk, tiu, tkp }),
    [agencyId, twk, tiu, tkp]
  );

  const totalScore = twk + tiu + tkp;
  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const shareLink = referralCode
    ? `${baseUrl}/prediktor?ref=${encodeURIComponent(referralCode)}`
    : `${baseUrl}/prediktor`;

  const shareText = [
    `🔮 Cek Rapor Pejuang CPNS 2027-ku di TembusASN:`,
    `${report.archetype.emoji} Tipe: ${report.archetype.title}`,
    `🎯 Peluang Tembus SKB (${prediction.agency.shortName}): ${prediction.probabilityPct}% (Skor ${totalScore})`,
    `🔍 Penyakit Ujian: ${report.primaryDisease.title}`,
    ``,
    `Cek tipe pejuang & peluang instansimu gratis di sini:`,
    shareLink,
  ].join("\n");

  const threadsHref = `https://www.threads.net/intent/post?text=${encodeURIComponent(shareText)}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  function handleDownloadCard() {
    setDownloading(true);
    try {
      const canvas = buildWrappedCanvas({
        userName,
        agencyShort: prediction.agency.shortName,
        probabilityPct: prediction.probabilityPct,
        statusLabel: prediction.statusLabel,
        totalScore,
        twk,
        tiu,
        tkp,
        archetypeEmoji: report.archetype.emoji,
        archetypeTitle: report.archetype.title,
        archetypeTagline: report.archetype.tagline,
        superpower: report.archetype.superpower,
        primaryDiseaseTitle: report.primaryDisease.title,
        primaryDiseaseMetric: report.primaryDisease.metricLabel,
        referralCode,
      });
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `rapor-pejuang-tembusasn-${prediction.probabilityPct}pct.png`;
      a.click();
    } finally {
      setDownloading(false);
    }
  }

  const gaugeToneClass =
    prediction.tone === "emerald"
      ? "text-emerald-300 border-emerald-400/40 bg-emerald-500/15"
      : prediction.tone === "cyan"
        ? "text-[#7DE2FF] border-[#00D2FF]/40 bg-[#00D2FF]/15"
        : prediction.tone === "amber"
          ? "text-amber-300 border-amber-400/40 bg-amber-500/15"
          : "text-rose-300 border-rose-400/40 bg-rose-500/15";

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/35 bg-[#00D2FF]/12 px-3 py-1 text-[11px] font-bold text-[#7DE2FF]">
            <Sparkles className="h-3.5 w-3.5" />
            Prediktor Peluang SKB + Rapor Penyakit Ujian
          </span>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Seberapa Besar Peluangmu Tembus{" "}
            <span className="bg-gradient-to-r from-[#00D2FF] to-emerald-300 bg-clip-text text-transparent">
              3× Formasi SKB
            </span>
            ?
          </h1>
          <p className="mt-1 text-xs text-[#9A9AA6] sm:text-sm">
            Simulasikan skormu terhadap 24 Instansi resmi CPNS 2026–2027 &amp; bedah 4 penyakit
            ujian tersembunyi dari riwayat tryoutmu.
          </p>
        </div>
      </div>

      {/* SECTION 1: INTERACTIVE SKB PROBABILITY PREDICTOR */}
      <section className="rounded-3xl border border-white/[0.08] bg-[#121215] p-5 sm:p-7">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Controls */}
          <div className="space-y-4 lg:col-span-7">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#C8C8D4]">
                <Building2 className="h-3.5 w-3.5 text-[#00D2FF]" />
                Pilih Instansi Impian (24 Instansi Resmi 2026–2027)
              </label>
              <select
                value={agencyId}
                onChange={(e) => setAgencyId(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-3 text-xs font-semibold text-white focus:border-[#00D2FF]/60 focus:outline-none sm:text-sm"
              >
                {AGENCY_PRESETS.map((ag) => (
                  <option key={ag.id} value={ag.id}>
                    {ag.name} ({ag.quotaLabel} · Target Aman {ag.targetScore})
                  </option>
                ))}
              </select>
            </div>

            {/* 3 Clean Sliders */}
            <div className="space-y-3 rounded-2xl bg-[#0B0B0E] p-4">
              {[
                { label: "TWK (PG 65 · Maks 150)", val: twk, set: setTwk, max: 150, pg: 65, accent: "accent-[#00D2FF]" },
                { label: "TIU (PG 80 · Maks 175)", val: tiu, set: setTiu, max: 175, pg: 80, accent: "accent-purple-400" },
                { label: "TKP (PG 166 · Maks 225)", val: tkp, set: setTkp, max: 225, pg: 166, accent: "accent-emerald-400" },
              ].map((s) => (
                <div key={s.label}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#C8C8D4]">{s.label}</span>
                    <span
                      className={`font-mono font-extrabold ${
                        s.val >= s.pg ? "text-emerald-300" : "text-rose-300"
                      }`}
                    >
                      {s.val} {s.val >= s.pg ? "✓" : `(kurang ${s.pg - s.val})`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={s.max}
                    step={1}
                    value={s.val}
                    onChange={(e) => s.set(Number(e.target.value))}
                    className={`mt-1.5 w-full cursor-pointer ${s.accent}`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Live Probability Gauge */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B0B0E] p-5 text-center lg:col-span-5">
            <div>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-extrabold ${gaugeToneClass}`}
              >
                <Target className="h-3 w-3" />
                {prediction.statusLabel}
              </span>

              <div className="mt-4 font-mono text-6xl font-black tracking-tight text-white">
                {prediction.probabilityPct}
                <span className="text-2xl text-[#00D2FF]">%</span>
              </div>
              <p className="mt-1 text-xs text-[#9A9AA6]">
                Estimasi Peluang SKB di{" "}
                <strong className="text-white">{prediction.agency.shortName}</strong>
              </p>

              <div className="mt-4 flex items-center justify-center gap-3 font-mono text-xs">
                <span className="rounded-xl bg-[#121215] px-3 py-1.5 text-white">
                  Skor: <strong>{totalScore}</strong>
                </span>
                <span className="rounded-xl bg-[#121215] px-3 py-1.5 text-[#7DE2FF]">
                  Target: <strong>{prediction.agency.targetScore}</strong>
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-white/[0.07] pt-4 text-left">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C8C9A]">
                Resep Poin Persis Menuju Aman
              </p>
              {prediction.subtestRecipe.map((rec) => (
                <div
                  key={rec.subtest}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-[#D4D4E0]">
                    <strong className="font-mono text-white">{rec.subtest}</strong>:{" "}
                    {rec.delta > 0 ? (
                      <span className="text-amber-300">perlu +{rec.delta} poin</span>
                    ) : (
                      <span className="text-emerald-300">sudah aman ✓</span>
                    )}
                  </span>
                  {rec.delta > 0 && isLoggedIn && (
                    <Link
                      href={rec.drillHref}
                      className="font-bold text-[#7DE2FF] hover:text-white"
                    >
                      Drilling →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: SPOTIFY WRAPPED STYLE ARCHETYPE CARD */}
      <section className="relative overflow-hidden rounded-3xl border border-purple-500/30 bg-gradient-to-br from-[#161128] via-[#121215] to-[#0D1624] p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <motion.div
              whileHover={{ scale: 1.08, rotate: 6 }}
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#0B0B0E] text-4xl shadow-inner"
            >
              {report.archetype.emoji}
            </motion.div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-300">
                Kartu Tipe Pejuang CPNS-mu (Wrapped 9:16)
              </span>
              <h2 className="mt-1 text-xl font-black text-white sm:text-2xl">
                {report.archetype.title}
              </h2>
              <p className="mt-1 max-w-lg text-xs leading-relaxed text-[#B4B4C8]">
                {report.archetype.tagline}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                <span className="rounded-full bg-emerald-500/15 px-3 py-1 font-semibold text-emerald-300">
                  ⚡ {report.archetype.superpower}
                </span>
                <span className="rounded-full bg-amber-500/15 px-3 py-1 font-semibold text-amber-200">
                  ⚠️ {report.archetype.kryptonite}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownloadCard}
              className="btn-glow inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-extrabold text-[#06090F] hover:brightness-110"
            >
              <Download className="h-3.5 w-3.5" />
              {downloading ? "Membuat..." : "Download Kartu 9:16"}
            </button>
            <div className="flex gap-2">
              <a
                href={threadsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-purple-500/20 px-4 py-2 text-xs font-bold text-purple-200 hover:bg-purple-500/30"
              >
                <AtSign className="h-3.5 w-3.5" />
                Threads
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-500/20 px-4 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WA
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: 4 HIDDEN EXAM DISEASES PSYCHOMETRIC SCAN */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h2 className="text-base font-bold text-white">
              Scan 4 &ldquo;Penyakit Tersembunyi&rdquo; Ujianmu
            </h2>
            <p className="text-xs text-[#8C8C9A]">
              {report.hasExamHistory
                ? `Dianalisis otomatis dari ${report.analyzedAttemptsCount} riwayat tryout (${report.analyzedQuestionsCount} butir soal terbaru).`
                : "Mulai 1 paket tryout gratis untuk membuka hasil scan psikometrik pribadimu."}
            </p>
          </div>
          {!isLoggedIn && (
            <Link
              href="/login?mode=register&next=%2Fdashboard%2Fprediktor"
              className="inline-flex items-center gap-1 rounded-full bg-[#00D2FF] px-4 py-2 text-xs font-extrabold text-[#06090F]"
            >
              Scan Skor Asliku Gratis →
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {report.diseases.map((d, idx) => {
            const lockedForFree = isLoggedIn && !isPremium && idx >= 2 && report.hasExamHistory;
            const sevBadge =
              d.severity === "kritis"
                ? "bg-rose-500/20 text-rose-300"
                : d.severity === "waspada"
                  ? "bg-amber-500/20 text-amber-200"
                  : "bg-emerald-500/20 text-emerald-300";

            if (lockedForFree) {
              return (
                <div
                  key={d.id}
                  className="flex flex-col justify-between rounded-2xl border border-amber-400/25 bg-[#121215] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xl">{d.emoji}</span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
                        <Lock className="h-3 w-3" />
                        Analisis Penuh VIP
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-bold text-white">{d.title}</h3>
                    <p className="mt-1 text-xs text-[#8C8C9A]">
                      Data metrik &amp; resep perbaikannya sudah terdeteksi. Aktifkan Akses Penuh
                      untuk membedah seluruh 4 indikator psikometrikmu!
                    </p>
                  </div>
                  <Link
                    href="/pricing"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200"
                  >
                    <Crown className="h-3.5 w-3.5" />
                    Buka Rapor Penuh &amp; 33 Paket VIP →
                  </Link>
                </div>
              );
            }

            return (
              <div
                key={d.id}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#121215] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xl">{d.emoji}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${sevBadge}`}>
                      {d.severity === "aman" ? (
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          Aman
                        </span>
                      ) : (
                        d.severity
                      )}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold text-white">{d.title}</h3>
                  <p className="mt-1 font-mono text-[11px] font-bold text-[#7DE2FF]">
                    {d.metricLabel}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">{d.summary}</p>
                </div>

                <Link
                  href={isLoggedIn ? d.fixHref : "/login?mode=register"}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#7DE2FF] hover:text-white"
                >
                  <Zap className="h-3.5 w-3.5" />
                  {d.fixActionLabel}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
