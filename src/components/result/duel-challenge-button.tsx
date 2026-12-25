"use client";

import { useState } from "react";
import { Check, Copy, Swords } from "lucide-react";
import { siteConfig } from "@/lib/config";

interface DuelChallengeButtonProps {
  packageSlug: string;
  packageTitle: string;
  challengerName: string;
  scoreTwk: number;
  scoreTiu: number;
  scoreTkp: number;
  totalScore: number;
  referralCode?: string | null;
}

export function DuelChallengeButton({
  packageSlug,
  packageTitle,
  challengerName,
  scoreTwk,
  scoreTiu,
  scoreTkp,
  totalScore,
  referralCode,
}: DuelChallengeButtonProps) {
  const [copied, setCopied] = useState(false);

  const params = new URLSearchParams({
    pkg: packageSlug,
    name: challengerName.slice(0, 28),
    twk: String(scoreTwk),
    tiu: String(scoreTiu),
    tkp: String(scoreTkp),
    total: String(totalScore),
  });
  if (referralCode) {
    params.set("ref", referralCode);
  }

  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const duelUrl = `${baseUrl}/duel?${params.toString()}`;

  const waText = [
    `⚔️ *TANTANGAN DUEL SKD CPNS 1-vs-1!*`,
    `${challengerName} menantang kamu mengalahkan skornya di *${packageTitle}*:`,
    `• Total Skor: *${totalScore}/550* (TWK ${scoreTwk} | TIU ${scoreTiu} | TKP ${scoreTkp})`,
    ``,
    `Berani kalahkan skor ini? Gratis dikerjakan + langsung adu skor head-to-head di sini:`,
    duelUrl,
  ].join("\n");

  const waHref = `https://wa.me/?text=${encodeURIComponent(waText)}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(duelUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/45 bg-purple-500/15 px-3.5 py-2.5 text-xs font-bold text-purple-200 transition-colors hover:bg-purple-500/25 hover:text-white"
      >
        <Swords className="h-3.5 w-3.5 text-purple-300" />
        Tantang Teman 1-vs-1 (WA)
      </a>

      <button
        type="button"
        onClick={() => void handleCopy()}
        className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-[#D4D4E0] hover:border-white/[0.22] hover:text-white"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            Link Duel Tersalin
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            Salin Link Duel
          </>
        )}
      </button>
    </div>
  );
}
