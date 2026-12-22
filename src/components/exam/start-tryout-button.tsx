"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, AlertCircle } from "lucide-react";

interface StartTryoutButtonProps {
  slug: string;
}

export function StartTryoutButton({ slug }: StartTryoutButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/attempts/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });

      const data = (await res.json()) as {
        redirectUrl?: string;
        upgradeUrl?: string;
        error?: string;
      };

      if (!res.ok) {
        if (res.status === 401) {
          router.push(`/login?next=${encodeURIComponent(`/tryout/${slug}`)}`);
          return;
        }
        if (res.status === 403 && data.upgradeUrl) {
          router.push(data.upgradeUrl);
          return;
        }
        setError(data.error ?? "Gagal memulai simulasi ujian.");
        setLoading(false);
        return;
      }

      if (data.redirectUrl) {
        router.push(data.redirectUrl);
      }
    } catch {
      setError("Koneksi bermasalah. Silakan coba lagi.");
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-end">
      <button
        type="button"
        onClick={handleStart}
        disabled={loading}
        className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-3 text-sm font-semibold text-[#06090F] transition-all hover:brightness-110 disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Menyiapkan Ruang CAT...
          </>
        ) : (
          <>
            Mulai Simulasi CAT Sekarang
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>

      {error && (
        <p className="inline-flex items-center gap-1.5 text-xs text-rose-300">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      )}
    </div>
  );
}
