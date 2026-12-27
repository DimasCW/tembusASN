"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  ExternalLink,
  Loader2,
  Mail,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { siteConfig } from "@/lib/config";

interface LoginFormProps {
  initialMode?: "login" | "register";
  selectedPlan?: string;
  reason?: string;
  errorCode?: string;
  nextPath?: string;
}

const IN_APP_BROWSER_RE =
  /Barcelona|Instagram|FBAN|FBAV|FB_IAB|FBIOS|TikTok|BytedanceWebview|musical_ly|Line\/|MicroMessenger|Snapchat|;\s*wv\)/i;

function subscribeNoop() {
  return () => {};
}

function getIsInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return IN_APP_BROWSER_RE.test(navigator.userAgent || "");
}

function getServerInAppBrowser(): boolean {
  return false;
}

export function LoginForm({
  initialMode = "login",
  selectedPlan,
  reason,
  errorCode,
  nextPath = "/dashboard",
}: LoginFormProps) {
  const router = useRouter();
  const supabaseReady = isSupabaseConfigured();
  const isInAppBrowser = useSyncExternalStore(
    subscribeNoop,
    getIsInAppBrowser,
    getServerInAppBrowser
  );

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(
    reason === "session_replaced"
      ? {
          type: "error",
          text: "Sesi kamu berakhir karena akun ini baru saja login di perangkat lain.",
        }
      : errorCode === "oauth_failed"
        ? {
            type: "error",
            text: "Login Google gagal atau dibatalkan. Kalau kamu buka dari Threads/IG, buka lewat Chrome/Safari atau langsung daftar pakai Email di bawah.",
          }
        : null
  );

  const safeNext =
    nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard";
  const redirectTarget =
    selectedPlan === "yearly" || selectedPlan === "lifetime"
      ? `/pricing?checkout=${selectedPlan}`
      : safeNext;

  async function completeLocalDemoLogin(
    demoEmail: string,
    demoName?: string,
    method: "google" | "email" | "demo" = "demo"
  ) {
    const res = await fetch("/api/auth/demo-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: demoEmail, fullName: demoName, method }),
    });
    if (!res.ok) {
      setMessage({ type: "error", text: "Gagal masuk pada sesi lokal." });
      setLoading(false);
      return;
    }
    router.push(redirectTarget);
    router.refresh();
  }

  async function handleGoogleLogin() {
    setLoading(true);
    setMessage(null);

    if (!supabaseReady) {
      await completeLocalDemoLogin("peserta.google@tembusasn.id", "Peserta TembusASN", "google");
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTarget)}`,
      },
    });

    if (error) {
      setMessage({ type: "error", text: error.message });
      setLoading(false);
    }
  }

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (!supabaseReady) {
      await completeLocalDemoLogin(email, fullName, "email");
      return;
    }

    const supabase = createClient();
    const cleanEmail = email.trim().toLowerCase();

    if (mode === "register") {
      try {
        const regRes = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: cleanEmail,
            password,
            fullName: fullName.trim() || cleanEmail.split("@")[0],
          }),
        });
        const regData = (await regRes.json().catch(() => ({}))) as {
          ok?: boolean;
          code?: string;
          error?: string;
        };

        if (!regRes.ok) {
          setLoading(false);
          setMessage({
            type: "error",
            text: regData.error ?? "Gagal mendaftar. Coba periksa kembali email & kata sandimu.",
          });
          if (regData.code === "email_exists") {
            setMode("login");
          }
          return;
        }
      } catch {
        setLoading(false);
        setMessage({
          type: "error",
          text: "Koneksi bermasalah saat mendaftar. Pastikan internet stabil lalu coba lagi.",
        });
        return;
      }

      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (signInErr) {
        setLoading(false);
        setMode("login");
        setMessage({
          type: "success",
          text: "Akun berhasil dibuat. Silakan klik Masuk untuk lanjut ke dashboard.",
        });
        return;
      }

      await fetch("/api/auth/track-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method: "email" }),
        keepalive: true,
      }).catch(() => {});

      router.push(redirectTarget);
      router.refresh();
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error) {
      setLoading(false);
      const errLower = (error.message ?? "").toLowerCase();
      if (errLower.includes("not confirmed")) {
        setMessage({
          type: "error",
          text: "Email akunmu belum diverifikasi. Cek kotak masuk/Spam atau klik 'Lanjutkan dengan Google'.",
        });
      } else if (errLower.includes("rate limit") || errLower.includes("too many")) {
        setMessage({
          type: "error",
          text: "Terlalu banyak percobaan login. Tunggu 1 menit lalu coba lagi.",
        });
      } else {
        setMessage({
          type: "error",
          text: "Email atau kata sandi belum cocok. Kalau dulu daftar lewat Google, klik tombol 'Lanjutkan dengan Google'.",
        });
      }
      return;
    }

    await fetch("/api/auth/track-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ method: "email" }),
      keepalive: true,
    }).catch(() => {});

    router.push(redirectTarget);
    router.refresh();
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-[#E4E0D5] bg-white p-6 shadow-[0_14px_38px_-24px_rgba(24,24,27,0.14)] sm:p-8 dark:border-white/[0.1] dark:bg-[#191917] dark:shadow-none">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#18181B] dark:text-[#F4F3EE]">
          {mode === "login" ? `Masuk ke ${siteConfig.name}` : "Buat akun gratis"}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A8A69E]">
          {mode === "login"
            ? "Lanjutkan latihan CAT SKD dan pantau riwayat nilaimu."
            : "Biar progres, Bank Salah, dan 30 paket gratis langsung tersimpan rapi."}
        </p>
      </div>

      {isInAppBrowser && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#F3D399] bg-[#FFFBEB] px-3.5 py-3 text-xs leading-relaxed text-[#78350F] dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-200">
          <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309] dark:text-amber-300" />
          <span>
            Kamu buka dari browser aplikasi (Threads / IG / TikTok).{" "}
            <strong className="text-[#18181B] dark:text-white">
              Daftar &amp; masuk pakai Email di bawah langsung bisa tanpa verifikasi.
            </strong>{" "}
            Kalau mau pakai Google, ketuk menu <strong>⋮ / ⋯ → Buka di Chrome / Safari</strong>.
          </span>
        </div>
      )}

      {message && (
        <div
          className={`mt-5 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
            message.type === "error"
              ? "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-200"
              : "border-[#CCFBF1] bg-[#F0FDFA] text-[#115E59] dark:border-[#2DD4BF]/35 dark:bg-[#0F766E]/15 dark:text-[#CCFBF1]"
          }`}
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{message.text}</span>
        </div>
      )}

      {/* Google One-Click Login */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#DDD9CE] bg-[#FAF9F5] px-4 py-3 text-sm font-semibold text-[#18181B] transition-colors hover:bg-[#F3F1EA] disabled:opacity-60 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8.8 12 .8 7.4.8 3.4 3.4 1.5 7.2l3.6 2.8C6 7.1 8.8 5 12 5z"
          />
          <path
            fill="#4285F4"
            d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
          />
          <path
            fill="#FBBC05"
            d="M5.1 14c-.2-.6-.4-1.3-.4-2s.1-1.4.4-2L1.5 7.2C.5 9.1 0 11 0 12s.5 2.9 1.5 4.8L5.1 14z"
          />
          <path
            fill="#34A853"
            d="M12 23.2c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.2 0-6-2.1-6.9-5.1L1.5 16.3C3.4 20.6 7.4 23.2 12 23.2z"
          />
        </svg>
        Lanjutkan dengan Google
      </button>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#EAE7DF] dark:bg-white/[0.08]" />
        <span className="text-[11px] uppercase tracking-wider text-[#71717A] dark:text-[#8E8C84]">
          atau email
        </span>
        <div className="h-px flex-1 bg-[#EAE7DF] dark:bg-white/[0.08]" />
      </div>

      <form onSubmit={handleEmailSubmit} className="space-y-3.5">
        {mode === "register" && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3F3F46] dark:text-[#D4D3CC]">
              Nama lengkap
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className="w-full rounded-xl border border-[#DDD9CE] bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#18181B] placeholder-[#A1A1AA] outline-none transition-colors focus:border-[#0F766E] dark:border-white/[0.12] dark:bg-[#131311] dark:text-white dark:focus:border-[#2DD4BF]"
            />
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#3F3F46] dark:text-[#D4D3CC]">
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full rounded-xl border border-[#DDD9CE] bg-[#FAF9F5] py-2.5 pr-3.5 pl-10 text-sm text-[#18181B] placeholder-[#A1A1AA] outline-none transition-colors focus:border-[#0F766E] dark:border-white/[0.12] dark:bg-[#131311] dark:text-white dark:focus:border-[#2DD4BF]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#3F3F46] dark:text-[#D4D3CC]">
            Kata sandi
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-xl border border-[#DDD9CE] bg-[#FAF9F5] py-2.5 pr-3.5 pl-10 text-sm text-[#18181B] placeholder-[#A1A1AA] outline-none transition-colors focus:border-[#0F766E] dark:border-white/[0.12] dark:bg-[#131311] dark:text-white dark:focus:border-[#2DD4BF]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-glow mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              {mode === "login" ? "Masuk ke Dashboard" : "Daftar Gratis Sekarang"}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-5 text-center text-xs text-[#52525B] dark:text-[#A8A69E]">
        {mode === "login" ? (
          <>
            Belum punya akun?{" "}
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setMessage(null);
              }}
              className="font-semibold text-[#0F766E] hover:underline dark:text-[#2DD4BF]"
            >
              Daftar gratis
            </button>
          </>
        ) : (
          <>
            Sudah punya akun?{" "}
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setMessage(null);
              }}
              className="font-semibold text-[#0F766E] hover:underline dark:text-[#2DD4BF]"
            >
              Masuk di sini
            </button>
          </>
        )}
      </div>

      <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-[#EAE7DF] pt-4 text-[11px] text-[#71717A] dark:border-white/[0.08] dark:text-[#8E8C84]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
        <span>
          {supabaseReady
            ? "Akun gratis langsung bisa kerjakan 30 paket tryout."
            : "Mode dev lokal aktif — tombol masuk menggunakan sesi simulasi."}
        </span>
      </div>
    </div>
  );
}
