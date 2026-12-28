"use client";

import { useEffect, useState } from "react";
import { AtSign, Check, Copy, Download, MessageCircle, Share2 } from "lucide-react";
import { siteConfig } from "@/lib/config";

interface ShareScoreCardProps {
  participantName: string;
  packageTitle: string;
  scoreTwk: number;
  scoreTiu: number;
  scoreTkp: number;
  pgTwk: number;
  pgTiu: number;
  pgTkp: number;
  totalScore: number;
  maxTotal: number;
  passedPg: boolean;
  rank: number | null;
  totalParticipants: number;
  referralCode?: string | null;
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

function buildStoryCanvas(
  props: ShareScoreCardProps,
  resolvedRefCode: string | null
): HTMLCanvasElement {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Background deep dark gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#090B11");
  bg.addColorStop(0.5, "#0D101B");
  bg.addColorStop(1, "#120D22");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Ambient cyan & purple glow blobs
  const glow1 = ctx.createRadialGradient(200, 260, 20, 200, 260, 520);
  glow1.addColorStop(0, "rgba(0, 210, 255, 0.22)");
  glow1.addColorStop(1, "rgba(0, 210, 255, 0)");
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(880, 1520, 20, 880, 1520, 560);
  glow2.addColorStop(0, "rgba(139, 92, 246, 0.24)");
  glow2.addColorStop(1, "rgba(139, 92, 246, 0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Top Logo Badge (3 Pilar SKD)
  drawRoundedRect(ctx, 88, 120, 86, 86, 20);
  const badgeGrad = ctx.createLinearGradient(88, 120, 174, 206);
  badgeGrad.addColorStop(0, "#0E2838");
  badgeGrad.addColorStop(1, "#1F1638");
  ctx.fillStyle = badgeGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(0,210,255,0.45)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Draw 3 Pilar SKD bars inside badge
  ctx.strokeStyle = "rgba(0,210,255,0.5)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(102, 169);
  ctx.lineTo(160, 169);
  ctx.stroke();

  const bars = [
    { x: 108, hTop: 11 },
    { x: 126, hTop: 20 },
    { x: 144, hTop: 29 },
  ];
  for (const b of bars) {
    ctx.fillStyle = "rgba(139,92,246,0.75)";
    drawRoundedRect(ctx, b.x, 173, 12, 15, 3);
    ctx.fill();
    ctx.fillStyle = "#00D2FF";
    drawRoundedRect(ctx, b.x, 165 - b.hTop, 12, b.hTop, 3);
    ctx.fill();
  }

  // Brand text
  ctx.font = "800 50px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("Tembus", 196, 178);
  const tembusWidth = ctx.measureText("Tembus").width;
  ctx.fillStyle = "#00D2FF";
  ctx.fillText("ASN", 196 + tembusWidth, 178);

  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#94A3B8";
  ctx.fillText("SIMULASI CAT SKD CPNS SUPER HOTS", 196, 212);

  // Main Glass Card
  drawRoundedRect(ctx, 72, 270, W - 144, 1290, 44);
  ctx.fillStyle = "rgba(18, 18, 24, 0.92)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const isSafeZone =
    props.passedPg && props.totalScore >= siteConfig.safeZoneTargets.total;
  const pillText = isSafeZone
    ? "ZONA AMAN PERANKINGAN 3× FORMASI"
    : props.passedPg
      ? "LULUS PASSING GRADE SKD"
      : "PROGRES LATIHAN SKD SUPER HOTS";
  const pillColor = isSafeZone
    ? "#34D399"
    : props.passedPg
      ? "#00D2FF"
      : "#FBBF24";

  // Status Pill
  ctx.font = "800 26px system-ui, -apple-system, sans-serif";
  const pillW = Math.min(820, ctx.measureText(pillText).width + 72);
  drawRoundedRect(ctx, (W - pillW) / 2, 336, pillW, 64, 32);
  ctx.fillStyle = isSafeZone
    ? "rgba(16, 185, 129, 0.18)"
    : props.passedPg
      ? "rgba(0, 210, 255, 0.16)"
      : "rgba(251, 191, 36, 0.16)";
  ctx.fill();
  ctx.strokeStyle = pillColor;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = pillColor;
  ctx.textAlign = "center";
  ctx.fillText(pillText, W / 2, 377);

  // Participant Name & Package
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 54px system-ui, -apple-system, sans-serif";
  const displayName =
    props.participantName.length > 26
      ? `${props.participantName.slice(0, 25)}…`
      : props.participantName;
  ctx.fillText(displayName, W / 2, 480);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "600 28px system-ui, -apple-system, sans-serif";
  const shortPkg =
    props.packageTitle.length > 44
      ? `${props.packageTitle.slice(0, 43)}…`
      : props.packageTitle;
  ctx.fillText(shortPkg, W / 2, 532);

  // Big Score Box
  drawRoundedRect(ctx, 130, 588, W - 260, 310, 36);
  const scoreBg = ctx.createLinearGradient(130, 588, W - 130, 898);
  scoreBg.addColorStop(0, "rgba(0, 210, 255, 0.12)");
  scoreBg.addColorStop(1, "rgba(139, 92, 246, 0.14)");
  ctx.fillStyle = scoreBg;
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 210, 255, 0.35)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#7DE2FF";
  ctx.font = "700 28px system-ui, -apple-system, sans-serif";
  ctx.fillText("TOTAL SKOR SKD", W / 2, 650);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 154px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(String(props.totalScore), W / 2, 804);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "600 28px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    props.rank
      ? `dari ${props.maxTotal} poin  •  Peringkat #${props.rank} Nasional`
      : `dari maksimal ${props.maxTotal} poin`,
    W / 2,
    862
  );

  // 3 Subtest Rows
  const subtests = [
    {
      label: "TWK — Wawasan Kebangsaan",
      score: props.scoreTwk,
      pg: props.pgTwk,
      max: 150,
      color: "#00D2FF",
    },
    {
      label: "TIU — Intelegensia Umum",
      score: props.scoreTiu,
      pg: props.pgTiu,
      max: 175,
      color: "#A78BFA",
    },
    {
      label: "TKP — Karakteristik Pribadi",
      score: props.scoreTkp,
      pg: props.pgTkp,
      max: 225,
      color: "#34D399",
    },
  ];

  let y = 955;
  ctx.textAlign = "left";
  for (const s of subtests) {
    const ok = s.score >= s.pg;
    drawRoundedRect(ctx, 130, y, W - 260, 152, 26);
    ctx.fillStyle = "#0B0C12";
    ctx.fill();
    ctx.strokeStyle = ok ? "rgba(52, 211, 153, 0.35)" : "rgba(251, 113, 133, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#E2E8F0";
    ctx.font = "700 27px system-ui, -apple-system, sans-serif";
    ctx.fillText(s.label, 166, y + 52);

    ctx.textAlign = "right";
    ctx.fillStyle = ok ? "#6EE7B7" : "#FDA4AF";
    ctx.font = "800 38px ui-monospace, monospace";
    ctx.fillText(`${s.score}`, W - 166, y + 56);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `PG ${s.pg} • ${ok ? "Lulus PG" : `Kurang ${s.pg - s.score}`}`,
      W - 166,
      y + 92
    );

    // Progress bar
    const barX = 166;
    const barY = y + 108;
    const barW = W - 332;
    drawRoundedRect(ctx, barX, barY, barW, 18, 9);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fill();

    const fillW = Math.max(18, Math.min(barW, Math.round((s.score / s.max) * barW)));
    drawRoundedRect(ctx, barX, barY, fillW, 18, 9);
    ctx.fillStyle = s.color;
    ctx.fill();

    ctx.textAlign = "left";
    y += 174;
  }

  // Motivational tagline inside card
  ctx.textAlign = "center";
  ctx.fillStyle = "#CBD5E1";
  ctx.font = "600 28px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    '"Latihan di soal lebih kejam, biar hari H terasa tenang."',
    W / 2,
    1515
  );

  // Footer Viral CTA Banner
  drawRoundedRect(ctx, 72, 1608, W - 144, 212, 34);
  const ctaGrad = ctx.createLinearGradient(72, 1608, W - 72, 1820);
  ctaGrad.addColorStop(0, "rgba(0, 210, 255, 0.18)");
  ctaGrad.addColorStop(1, "rgba(59, 130, 246, 0.22)");
  ctx.fillStyle = ctaGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 210, 255, 0.45)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 34px system-ui, -apple-system, sans-serif";
  ctx.fillText("Berani adu skor SKD Super HOTS?", W / 2, 1666);

  ctx.fillStyle = "#7DE2FF";
  ctx.font = "800 38px ui-monospace, monospace";
  ctx.fillText(
    resolvedRefCode ? `tembusasn.my.id/?ref=${resolvedRefCode}` : "tembusasn.my.id",
    W / 2,
    1722
  );

  ctx.fillStyle = resolvedRefCode ? "#6EE7B7" : "#CBD5E1";
  ctx.font = "700 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    resolvedRefCode
      ? `Pakai Kode Diskon Rp 5rb–10rb: ${resolvedRefCode} • 3 Paket Gratis + 60 Premium`
      : "Simulasi CAT SKD 674/2026 • 3 Paket Gratis + 60 Paket Premium",
    W / 2,
    1778
  );

  return canvas;
}

export function ShareScoreCard(props: ShareScoreCardProps) {
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (props.referralCode) {
      try {
        window.localStorage.setItem("tembusasn_my_ref_code", props.referralCode);
      } catch {
        // ignore
      }
    }
  }, [props.referralCode]);

  const myRefCode =
    props.referralCode ??
    (typeof window !== "undefined"
      ? window.localStorage.getItem("tembusasn_my_ref_code")
      : null);
  const shareUrlWithRef = myRefCode
    ? `${siteConfig.url.replace(/\/+$/, "")}/?ref=${encodeURIComponent(myRefCode)}`
    : siteConfig.url;

  const shareText = [
    `Hasil Tryout CAT SKD Super HOTS di ${siteConfig.name}:`,
    `Skor Total: ${props.totalScore}/${props.maxTotal} (${props.passedPg ? "LULUS PG" : "Terus Berjuang"})`,
    `TWK: ${props.scoreTwk} | TIU: ${props.scoreTiu} | TKP: ${props.scoreTkp}`,
    props.rank ? `Peringkat: #${props.rank} dari ${props.totalParticipants} peserta` : "",
    ``,
    `Yuk adu skor SKD 2027 (3 paket gratis + 60 paket Premium 674/2026) di ${shareUrlWithRef}${
      myRefCode ? ` — pakai kode ${myRefCode} buat diskon Rp 5rb–10rb!` : ""
    }`,
  ]
    .filter(Boolean)
    .join("\n");

  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const threadsShareUrl = `https://www.threads.net/intent/post?text=${encodeURIComponent(shareText)}`;

  function handleDownloadStory() {
    setDownloading(true);
    try {
      const canvas = buildStoryCanvas(props, myRefCode);
      const dataUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `kartu-skor-tembusasn-${props.totalScore}.png`;
      a.click();
    } finally {
      setDownloading(false);
    }
  }

  async function handleCopyText() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleDownloadStory}
        disabled={downloading}
        className="btn-glow inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-3.5 py-2.5 text-xs font-bold text-[#06090F] transition-all hover:brightness-110 disabled:opacity-60"
      >
        <Download className="h-3.5 w-3.5" />
        {downloading ? "Membuat Story..." : "Download Story 9:16"}
      </button>

      <a
        href={threadsShareUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-500/15 px-3.5 py-2.5 text-xs font-semibold text-purple-200 transition-colors hover:bg-purple-500/25"
      >
        <AtSign className="h-3.5 w-3.5" />
        Threads
      </a>

      <a
        href={waShareUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-2.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
      >
        <MessageCircle className="h-3.5 w-3.5" />
        Share WA
      </a>

      <button
        type="button"
        onClick={() => void handleCopyText()}
        className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-[#D4D4E0] transition-colors hover:border-white/[0.22] hover:text-white"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            Tersalin
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Salin Skor</span>
            <Share2 className="h-3.5 w-3.5 sm:hidden" />
          </>
        )}
      </button>
    </div>
  );
}
