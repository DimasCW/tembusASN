"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2, Mail, Lock, ShieldCheck } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { siteConfig } from "@/lib/config";

interface LoginFormProps {
  initialMode?: "login" | "register";
  selectedPlan?: string;
  reason?: string;
  nextPath?: string;
}

export function LoginForm({
  initialMode = "login",
  selectedPlan,
  reason,
  nextPath = "/dashboard",
}: LoginFormProps) {
  const router = useRouter();
  const supabaseReady = isSupabaseConfigured();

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

    if (mode === "register") {
      const { data: signUpData, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName.trim() || email.split("@")[0] },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTarget)}`,
        },
      });
      setLoading(false);
      if (error) {
        setMessage({ type: "error", text: error.message });
      } else if (signUpData.session) {
        await fetch("/api/auth/track-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ method: "email" }),
          keepalive: true,
        }).catch(() => {});
        router.push(redirectTarget);
        router.refresh();
      } else {
        setMessage({
          type: "success",
          text: "Pendaftaran berhasil! Cek inbox emailmu untuk verifikasi akun.",
        });
      }
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setMessage({ type: "error", text: "Email atau kata sandi tidak sesuai." });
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
    <div className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#121215]/95 p-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:p-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          {mode === "login" ? `Masuk ke ${siteConfig.name}` : `Buat Akun Gratis`}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">
          {mode === "login"
            ? "Masuk untuk mengakses semua paket simulasi CAT SKD dan menyimpan riwayat nilaimu."
            : "Daftar gratis dalam 10 detik untuk mulai mengerjakan paket simulasi CAT SKD."}
        </p>
      </div>

      {message && (
        <div
          className={`mt-5 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
            message.type === "error"
              ? "border-rose-500/35 bg-rose-500/10 text-rose-200"
              : "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
          }`}
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{message.text}</span>
        </div>
      )}

      {/* Primary Google One-Click Login */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/[0.14] bg-white/[0.06] px-4 py-3 text-sm font-semibold text-white transition-all hover:border-white/[0.25] hover:bg-white/[0.1] disabled:opacity-60"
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
        <div className="h-px flex-1 bg-white/[0.08]" />
        <span className="text-[11px] uppercase tracking-wider text-[#6A6A78]">atau email</span>
        <div className="h-px flex-1 bg-white/[0.08]" />
      </div>

      <form onSubmit={handleEmailSubmit} className="space-y-3.5">
        {mode === "register" && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white placeholder-[#5B5B68] outline-none transition-colors focus:border-[#00D2FF]/60"
            />
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">Email</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#666674]" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] py-2.5 pr-3.5 pl-10 text-sm text-white placeholder-[#5B5B68] outline-none transition-colors focus:border-[#00D2FF]/60"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#B4B4C2]">Kata Sandi</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#666674]" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] py-2.5 pr-3.5 pl-10 text-sm text-white placeholder-[#5B5B68] outline-none transition-colors focus:border-[#00D2FF]/60"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-glow mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-3 text-sm font-semibold text-[#06090F] transition-all hover:brightness-110 disabled:opacity-60"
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

      <div className="mt-5 text-center text-xs text-[#8C8C9A]">
        {mode === "login" ? (
          <>
            Belum punya akun?{" "}
            <button
              type="button"
              onClick={() => setMode("register")}
              className="font-semibold text-[#00D2FF] hover:underline"
            >
              Daftar gratis
            </button>
          </>
        ) : (
          <>
            Sudah punya akun?{" "}
            <button
              type="button"
              onClick={() => setMode("login")}
              className="font-semibold text-[#00D2FF] hover:underline"
            >
              Masuk di sini
            </button>
          </>
        )}
      </div>

      <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-white/[0.06] pt-4 text-[11px] text-[#6E6E7C]">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
        <span>
          {supabaseReady
            ? "Akun gratis langsung mendapat akses simulasi CAT SKD."
            : "Mode dev lokal aktif — tombol masuk menggunakan sesi simulasi lokal."}
        </span>
      </div>
    </div>
  );
}
