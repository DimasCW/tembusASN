"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Banknote,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Gift,
  Loader2,
  MessageCircle,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { formatRupiah, siteConfig, type PlanType } from "@/lib/config";
import type { UserReferralDashboardData } from "@/lib/referral/referral-store";

interface ReferralWorkspaceProps {
  initialData: UserReferralDashboardData;
  currentPlan: PlanType;
}

const PAYOUT_CHANNELS = ["DANA", "GoPay", "ShopeePay", "SeaBank", "BRI", "BNI"];

export function ReferralWorkspace({
  initialData,
  currentPlan,
}: ReferralWorkspaceProps) {
  const router = useRouter();
  const [data, setData] = useState<UserReferralDashboardData>(initialData);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Withdraw form state
  const [channel, setChannel] = useState("DANA");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState(
    String(Math.max(siteConfig.referral.minWithdrawAmount, initialData.availableBalance))
  );
  const [submittingWd, setSubmittingWd] = useState(false);
  const [redeemingPlan, setRedeemingPlan] = useState<"yearly" | "lifetime" | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // Save own referral code for automatic attachment in Share Score WA links
  useEffect(() => {
    try {
      window.localStorage.setItem("tembusasn_my_ref_code", data.code);
    } catch {
      // ignore
    }
  }, [data.code]);

  async function refreshData() {
    const res = await fetch("/api/referral/me", { cache: "no-store" });
    if (res.ok) {
      const fresh = (await res.json()) as UserReferralDashboardData;
      setData(fresh);
      setWithdrawAmount(
        String(Math.max(siteConfig.referral.minWithdrawAmount, fresh.availableBalance))
      );
    }
  }

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // ignore
    }
  }

  async function handleWithdrawSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingWd(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/referral/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(withdrawAmount),
          channel,
          accountNumber,
          accountName,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback({ type: "error", text: json.error ?? "Gagal mengajukan penarikan." });
        return;
      }
      setAccountNumber("");
      setAccountName("");
      setFeedback({
        type: "success",
        text: "Pengajuan pencairan berhasil dikirim! Admin akan memproses transfer ke rekening/e-wallet kamu.",
      });
      await refreshData();
    } catch {
      setFeedback({ type: "error", text: "Gangguan koneksi saat mengirim pengajuan." });
    } finally {
      setSubmittingWd(false);
    }
  }

  async function handleRedeem(targetPlan: "yearly" | "lifetime") {
    setRedeemingPlan(targetPlan);
    setFeedback(null);
    try {
      const res = await fetch("/api/referral/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetPlan }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback({ type: "error", text: json.error ?? "Gagal menukar saldo." });
        return;
      }
      setFeedback({
        type: "success",
        text: `Selamat! Saldo referralmu berhasil ditukar — ${
          targetPlan === "lifetime" ? "Akses Selamanya" : "Akses 1 Tahun"
        } langsung aktif sekarang!`,
      });
      await refreshData();
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Gangguan koneksi saat menukar saldo." });
    } finally {
      setRedeemingPlan(null);
    }
  }

  const promoTemplates = [
    {
      id: "wa",
      title: "Grup WA / Telegram Pejuang CPNS",
      text: `Guys, nemu web tryout SKD CPNS keren banget (30 paket / 3.300 soal gratis dikerjakan + 33 paket Eksklusif VIP Ultra HOTS 674/2026, pembahasan 5 lapis gratis di HOTS #01, ada 378 Figural gambar A–E, Mode Drilling & Bank Salah!).\n\nKalau mau buka semua 63 paket (6.930 soal), pakai linkku biar otomatis dapat diskon Rp 2rb–Rp 3rb:\n${data.referralUrl}\n(Kode: ${data.code})`,
    },
    {
      id: "ig",
      title: "IG Story / Status WhatsApp",
      text: `Latihan CAT SKD CPNS 30 paket gratis + 33 paket Eksklusif VIP (total 6.930 soal 674/2026) + ada Cara Jawab Cepat & Kertas Buram Digital 🔥\nPakai kode ${data.code} buat diskon upgrade 👉 ${data.referralUrl}`,
    },
    {
      id: "tiktok",
      title: "Komentar / Bio TikTok",
      text: `Aku latihan SKD CPNS di TembusASN (gratis 30 paket soal + 33 paket Eksklusif VIP Ultra HOTS, total 6.930 soal & murah banget). Pakai kode ${data.code} di ${data.referralUrl} biar dapat potongan Rp 2.000–Rp 3.000 ya!`,
    },
  ];

  const waShareHref = `https://wa.me/?text=${encodeURIComponent(promoTemplates[0].text)}`;
  const canCashWithdraw = data.availableBalance >= siteConfig.referral.minWithdrawAmount;
  const canRedeemYearly =
    currentPlan !== "lifetime" && data.availableBalance >= siteConfig.plans.yearly.price;
  const canRedeemLifetime =
    currentPlan !== "lifetime" && data.availableBalance >= siteConfig.plans.lifetime.price;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
          <Gift className="h-3.5 w-3.5" />
          Program Bagi Hasil TembusASN
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Undang Teman &amp; Dapatkan Komisi
        </h1>
        <p className="mt-1 text-sm text-[#9A9AA6]">
          Bagikan link unikmu ke teman pejuang CPNS. Temanmu dapat{" "}
          <strong className="text-emerald-300">diskon langsung Rp 2.000–Rp 3.000</strong>, dan kamu
          dapat <strong className="text-[#7DE2FF]">komisi Rp 4.000–Rp 10.000</strong> per teman
          yang upgrade!
        </p>
      </div>

      {/* Hero Referral Link & Commission Breakdown */}
      <section className="relative overflow-hidden rounded-3xl border border-[#00D2FF]/35 bg-gradient-to-b from-[#111927] to-[#121216] p-5 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-56 w-80 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,210,255,0.2),rgba(16,185,129,0.12)_55%,transparent_80%)] blur-3xl"
        />

        <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-300">
                Pelacakan Otomatis 30 Hari
              </span>
              <span className="rounded-full border border-[#00D2FF]/35 bg-[#00D2FF]/12 px-3 py-1 font-mono text-[11px] font-bold text-[#7DE2FF]">
                Kode: {data.code}
              </span>
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8C9A]">
                Link Referral Unikmu
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <div className="flex-1 truncate rounded-xl border border-white/[0.12] bg-[#0A0B10] px-4 py-3 font-mono text-xs text-white sm:text-sm">
                  {data.referralUrl}
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopy("link", data.referralUrl)}
                  className="btn-glow inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-3 text-xs font-bold text-[#06090F]"
                >
                  {copiedKey === "link" ? (
                    <>
                      <Check className="h-4 w-4" />
                      Link Tersalin!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Salin Link
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <a
                href={waShareHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                Bagikan ke WhatsApp
              </a>
              <button
                type="button"
                onClick={() => void handleCopy("code", data.code)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.08]"
              >
                {copiedKey === "code" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Kode Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin Kode ({data.code})
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Commission Scheme Box */}
          <div className="space-y-3 rounded-2xl border border-white/[0.09] bg-[#0B0D14]/90 p-4 lg:col-span-5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <Sparkles className="h-4 w-4 text-[#00D2FF]" />
              Skema Bagi Hasil (Sama-Sama Untung!)
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="rounded-xl border border-white/[0.07] bg-[#12141E] p-3">
                <div className="flex items-center justify-between font-bold text-white">
                  <span>Teman Ambil 1 Tahun</span>
                  <span className="font-mono text-emerald-300">
                    +{formatRupiah(siteConfig.referral.yearly.commission)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#9A9AA8]">
                  Teman hemat {formatRupiah(siteConfig.referral.yearly.discount)} (bayar{" "}
                  {formatRupiah(
                    siteConfig.plans.yearly.price - siteConfig.referral.yearly.discount
                  )}
                  ) • Komisi masuk otomatis saat lunas.
                </p>
              </div>
              <div className="rounded-xl border border-[#00D2FF]/30 bg-[#0D1826] p-3">
                <div className="flex items-center justify-between font-bold text-white">
                  <span>Teman Ambil Selamanya</span>
                  <span className="font-mono text-[#7DE2FF]">
                    +{formatRupiah(siteConfig.referral.lifetime.commission)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#B4C4D8]">
                  Teman hemat {formatRupiah(siteConfig.referral.lifetime.discount)} (bayar{" "}
                  {formatRupiah(
                    siteConfig.plans.lifetime.price - siteConfig.referral.lifetime.discount
                  )}
                  ) • Ajak 4 teman sudah cuan Rp 40.000!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          {
            label: "Saldo Siap Tarik / Tukar",
            value: formatRupiah(data.availableBalance),
            sub: `Min. tarik tunai ${formatRupiah(siteConfig.referral.minWithdrawAmount)}`,
            icon: Wallet,
            accent: "text-emerald-300",
          },
          {
            label: "Komisi Menunggu Lunas",
            value: formatRupiah(data.totalPendingCommission),
            sub: `${data.pendingReferralsCount} invoice menunggu transfer`,
            icon: Clock,
            accent: "text-amber-300",
          },
          {
            label: "Teman Berhasil Upgrade",
            value: `${data.successfulReferralsCount} Orang`,
            sub: `Total komisi ${formatRupiah(data.totalCredited)}`,
            icon: Users,
            accent: "text-[#00D2FF]",
          },
          {
            label: "Sudah Ditarik / Ditukar",
            value: formatRupiah(data.totalUsedBalance),
            sub: "Tunai & tukar paket Premium",
            icon: Banknote,
            accent: "text-[#A78BFA]",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4"
            >
              <div className="flex items-center justify-between text-xs text-[#8C8C9A]">
                <span>{stat.label}</span>
                <Icon className={`h-4 w-4 ${stat.accent}`} />
              </div>
              <div className={`mt-2.5 font-mono text-xl font-extrabold sm:text-2xl ${stat.accent}`}>
                {stat.value}
              </div>
              <div className="mt-1 text-[11px] text-[#787886]">{stat.sub}</div>
            </div>
          );
        })}
      </div>

      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "success"
              ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-200"
              : "border-rose-500/40 bg-rose-500/12 text-rose-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Action Panels: Cash Withdrawal + Instant Redeem to Premium */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Tarik Tunai (Min Rp 25.000) */}
        <form
          onSubmit={handleWithdrawSubmit}
          className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#121216] p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-white">Tarik Saldo ke E-Wallet / Bank</h2>
              <p className="mt-0.5 text-xs text-[#8C8C9A]">
                Minimal pencairan {formatRupiah(siteConfig.referral.minWithdrawAmount)} • Bebas
                pilih DANA, GoPay, ShopeePay, SeaBank, BRI, atau BNI.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {PAYOUT_CHANNELS.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannel(ch)}
                className={`rounded-xl border py-2 text-xs font-bold transition-all ${
                  channel === ch
                    ? "border-[#00D2FF]/60 bg-[#00D2FF]/15 text-[#7DE2FF]"
                    : "border-white/[0.08] bg-[#0B0B0E] text-[#9A9AA6] hover:text-white"
                }`}
              >
                {ch}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-semibold text-[#9A9AA6]">
                No. HP / Rekening {channel}
              </label>
              <input
                type="text"
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="0812xxxx / No. Rekening"
                className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 text-xs text-white placeholder:text-[#5F5F70] focus:border-[#00D2FF]/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#9A9AA6]">Atas Nama</label>
              <input
                type="text"
                required
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="Nama pemilik rekening"
                className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 text-xs text-white placeholder:text-[#5F5F70] focus:border-[#00D2FF]/60 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#9A9AA6]">
              Nominal Penarikan (Rp)
            </label>
            <input
              type="number"
              min={siteConfig.referral.minWithdrawAmount}
              max={Math.max(siteConfig.referral.minWithdrawAmount, data.availableBalance)}
              required
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#0B0B0E] px-3.5 py-2.5 font-mono text-sm font-bold text-white focus:border-[#00D2FF]/60 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={!canCashWithdraw || submittingWd}
            className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-[#00D2FF] px-5 py-3 text-xs font-bold text-[#06090F] disabled:opacity-45"
          >
            {submittingWd ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Banknote className="h-4 w-4" />
            )}
            {canCashWithdraw
              ? `Ajukan Pencairan ke ${channel}`
              : `Butuh ${formatRupiah(
                  Math.max(0, siteConfig.referral.minWithdrawAmount - data.availableBalance)
                )} lagi untuk tarik tunai`}
          </button>
        </form>

        {/* Right: Tukar Saldo Jadi Paket Premium (Instan 1-Klik!) */}
        <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-[#8B5CF6]/30 bg-gradient-to-b from-[#161325] to-[#121216] p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2">
              <Crown className="h-4 w-4 text-amber-300" />
              <h2 className="text-base font-bold text-white">Tukar Saldo Jadi Premium</h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#9A9AA6]">
              Nggak perlu tunggu Rp 25.000! Saldo komisi bisa langsung ditukar jadi paket Premium
              secara instan tanpa transfer.
            </p>

            <div className="mt-4 space-y-3">
              <div className="rounded-xl border border-white/[0.09] bg-[#0B0C13] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Akses Penuh 1 Tahun</span>
                  <span className="font-mono text-sm font-extrabold text-[#7DE2FF]">
                    {formatRupiah(siteConfig.plans.yearly.price)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#8C8C9A]">
                  Cukup ajak 2 teman (Selamanya) atau 4 teman (1 Tahun) → langsung gratis 1 tahun!
                </p>
                <button
                  type="button"
                  disabled={!canRedeemYearly || redeemingPlan !== null}
                  onClick={() => void handleRedeem("yearly")}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#00D2FF]/45 bg-[#00D2FF]/15 px-3 py-2 text-xs font-bold text-[#7DE2FF] hover:bg-[#00D2FF]/25 disabled:opacity-45"
                >
                  {redeemingPlan === "yearly" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  {currentPlan === "lifetime"
                    ? "Sudah Akses Selamanya"
                    : canRedeemYearly
                      ? "Tukar Saldo → Aktifkan 1 Tahun"
                      : `Saldo kurang ${formatRupiah(
                          Math.max(0, siteConfig.plans.yearly.price - data.availableBalance)
                        )}`}
                </button>
              </div>

              <div className="rounded-xl border border-[#00D2FF]/35 bg-[#0D1624] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Akses Penuh Selamanya</span>
                  <span className="font-mono text-sm font-extrabold text-emerald-300">
                    {formatRupiah(siteConfig.plans.lifetime.price)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#9A9AA8]">
                  Aktif permanen lintas periode CPNS (2026, 2027, 2028+)!
                </p>
                <button
                  type="button"
                  disabled={!canRedeemLifetime || redeemingPlan !== null}
                  onClick={() => void handleRedeem("lifetime")}
                  className="btn-glow mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-3 py-2 text-xs font-bold text-[#06090F] disabled:opacity-45"
                >
                  {redeemingPlan === "lifetime" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Crown className="h-3.5 w-3.5" />
                  )}
                  {currentPlan === "lifetime"
                    ? "Sudah Akses Selamanya"
                    : canRedeemLifetime
                      ? "Tukar Saldo → Aktifkan Selamanya"
                      : `Saldo kurang ${formatRupiah(
                          Math.max(0, siteConfig.plans.lifetime.price - data.availableBalance)
                        )}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ready-to-Paste Promo Captions */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6">
        <h2 className="text-base font-bold text-white">Template Caption Siap Paste</h2>
        <p className="mt-0.5 text-xs text-[#8C8C9A]">
          Tinggal salin dan bagikan ke grup WA, IG Story, atau kolom komentar TikTok — link
          referralmu sudah otomatis terpasang!
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {promoTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-4"
            >
              <div>
                <div className="text-xs font-bold text-[#7DE2FF]">{tpl.title}</div>
                <p className="mt-2 whitespace-pre-line text-[11.5px] leading-relaxed text-[#B4B4C2]">
                  {tpl.text}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopy(`tpl-${tpl.id}`, tpl.text)}
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-2 text-xs font-semibold text-white hover:bg-white/[0.08]"
              >
                {copiedKey === `tpl-${tpl.id}` ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Caption Tersalin!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin Caption
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Histories: Commissions & Withdrawals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5">
          <h3 className="text-sm font-bold text-white">Riwayat Komisi Teman</h3>
          {data.commissions.length === 0 ? (
            <p className="mt-3 text-xs text-[#8C8C9A]">
              Belum ada teman yang upgrade lewat link referralmu. Bagikan linkmu di atas untuk mulai
              mengumpulkan komisi!
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {data.commissions.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#0B0B0E] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{c.buyerEmailMasked}</p>
                    <p className="text-[11px] text-[#8C8C9A]">
                      {c.planPurchased === "lifetime" ? "Akses Selamanya" : "Akses 1 Tahun"} •{" "}
                      {new Date(c.createdAt).toLocaleDateString("id-ID")}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono font-bold text-emerald-300">
                      +{formatRupiah(c.commissionAmount)}
                    </p>
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        c.status === "credited"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : c.status === "pending"
                            ? "bg-amber-500/15 text-amber-300"
                            : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {c.status === "credited"
                        ? "Masuk Saldo"
                        : c.status === "pending"
                          ? "Menunggu Bayar"
                          : "Dibatalkan"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5">
          <h3 className="text-sm font-bold text-white">Riwayat Penarikan &amp; Tukar Saldo</h3>
          {data.withdrawals.length === 0 ? (
            <p className="mt-3 text-xs text-[#8C8C9A]">
              Belum ada riwayat penarikan tunai maupun penukaran paket Premium.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {data.withdrawals.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#0B0B0E] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">
                      {w.payoutType === "cash"
                        ? `Tarik ke ${w.payoutChannel} (${w.accountNumber})`
                        : w.payoutType === "redeem_lifetime"
                          ? "Tukar Akses Selamanya"
                          : "Tukar Akses 1 Tahun"}
                    </p>
                    <p className="text-[11px] text-[#8C8C9A]">
                      {new Date(w.createdAt).toLocaleDateString("id-ID")}
                      {w.adminNote ? ` • ${w.adminNote}` : ""}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono font-bold text-white">{formatRupiah(w.amount)}</p>
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        w.status === "paid"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : w.status === "pending"
                            ? "bg-amber-500/15 text-amber-300"
                            : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {w.status === "paid"
                        ? "Selesai"
                        : w.status === "pending"
                          ? "Diproses Admin"
                          : "Ditolak (Dikembalikan)"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
