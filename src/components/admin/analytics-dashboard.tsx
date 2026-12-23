"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  Globe,
  Laptop,
  Loader2,
  LogIn,
  Monitor,
  RefreshCw,
  Search,
  Smartphone,
  Tablet,
  Users,
} from "lucide-react";
import type {
  AdminAnalyticsSummary,
  AuthMethod,
  DeviceType,
} from "@/lib/analytics/tracking-store";
import type { PlanType } from "@/lib/config";

interface AnalyticsDashboardProps {
  initialData: AdminAnalyticsSummary;
}

type DetailTab = "users" | "logins" | "visits";

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function formatTimeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "Baru saja";
  if (mins < 60) return `${mins} mnt lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  return `${days} hari lalu`;
}

function planBadge(plan: PlanType) {
  if (plan === "lifetime") {
    return (
      <span className="inline-flex rounded-full border border-[#00D2FF]/35 bg-[#00D2FF]/15 px-2 py-0.5 text-[11px] font-semibold text-[#7DE2FF]">
        Selamanya
      </span>
    );
  }
  if (plan === "yearly") {
    return (
      <span className="inline-flex rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
        1 Tahun
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-full border border-white/[0.1] bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-[#A8A8B6]">
      Gratis
    </span>
  );
}

function methodBadge(method: AuthMethod) {
  if (method === "google") {
    return (
      <span className="inline-flex rounded-md border border-blue-400/30 bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-blue-300">
        Google
      </span>
    );
  }
  if (method === "demo") {
    return (
      <span className="inline-flex rounded-md border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300">
        Demo Lokal
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-md border border-purple-400/30 bg-purple-500/10 px-2 py-0.5 text-[11px] font-medium text-purple-300">
      Email
    </span>
  );
}

function DeviceIcon({ device }: { device: DeviceType }) {
  if (device === "mobile") return <Smartphone className="h-3.5 w-3.5 text-[#00D2FF]" />;
  if (device === "tablet") return <Tablet className="h-3.5 w-3.5 text-[#A78BFA]" />;
  return <Monitor className="h-3.5 w-3.5 text-[#9A9AA6]" />;
}

export function AnalyticsDashboard({ initialData }: AnalyticsDashboardProps) {
  const [data, setData] = useState<AdminAnalyticsSummary>(initialData);
  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(
    initialData.rangeDays === 7 || initialData.rangeDays === 30
      ? initialData.rangeDays
      : 14
  );
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("users");
  const [searchQuery, setSearchQuery] = useState("");
  const [planFilter, setPlanFilter] = useState<"all" | PlanType>("all");
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [updatingEmail, setUpdatingEmail] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handlePlanChange(
    user: { userId: string; email: string; fullName: string },
    nextPlan: PlanType
  ) {
    setUpdatingEmail(user.email);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/users/plan", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.userId,
          email: user.email,
          fullName: user.fullName,
          planType: nextPlan,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: json.error ?? "Gagal mengubah paket peserta.",
        });
        return;
      }

      setData((prev) => ({
        ...prev,
        loggedInUsers: prev.loggedInUsers.map((item) =>
          item.email.toLowerCase() === user.email.toLowerCase()
            ? { ...item, planType: nextPlan }
            : item
        ),
        recentLogins: prev.recentLogins.map((item) =>
          item.email.toLowerCase() === user.email.toLowerCase()
            ? { ...item, planType: nextPlan }
            : item
        ),
      }));

      const label =
        nextPlan === "lifetime"
          ? "Premium Selamanya (Rp 25rb)"
          : nextPlan === "yearly"
            ? "Premium 1 Tahun (Rp 10rb)"
            : "Gratis (Rp 0)";

      setFeedback({
        type: "success",
        text: `Paket ${user.email} berhasil diubah menjadi ${label}.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat mengubah paket.",
      });
    } finally {
      setUpdatingEmail(null);
    }
  }

  async function fetchSummary(days: 7 | 14 | 30) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?days=${days}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = (await res.json()) as AdminAnalyticsSummary;
        setData(json);
        setRangeDays(days);
      }
    } finally {
      setLoading(false);
    }
  }

  const maxDailyViews = useMemo(() => {
    const max = Math.max(
      ...data.dailySeries.map((d) => Math.max(d.pageviews, d.uniqueVisitors, d.logins)),
      1
    );
    return max;
  }, [data.dailySeries]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.loggedInUsers.filter((u) => {
      if (planFilter !== "all" && u.planType !== planFilter) return false;
      if (!q) return true;
      return (
        u.email.toLowerCase().includes(q) ||
        u.fullName.toLowerCase().includes(q) ||
        u.lastBrowser.toLowerCase().includes(q) ||
        u.lastOs.toLowerCase().includes(q)
      );
    });
  }, [data.loggedInUsers, searchQuery, planFilter]);

  const filteredLogins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return data.recentLogins;
    return data.recentLogins.filter(
      (ev) =>
        ev.email.toLowerCase().includes(q) ||
        ev.fullName.toLowerCase().includes(q) ||
        ev.browser.toLowerCase().includes(q) ||
        (ev.ipAddress ?? "").toLowerCase().includes(q)
    );
  }, [data.recentLogins, searchQuery]);

  function handleExportCsv() {
    const headers = [
      "Nama",
      "Email",
      "Role",
      "Paket",
      "Metode Login",
      "Total Login",
      "Login Pertama",
      "Login Terakhir",
      "Perangkat",
      "Browser",
      "OS",
      "IP",
      "Negara",
    ];
    const rows = filteredUsers.map((u) => [
      u.fullName,
      u.email,
      u.role,
      u.planType,
      u.authMethod,
      String(u.loginCount),
      u.firstLoginAt,
      u.lastLoginAt,
      u.lastDevice,
      u.lastBrowser,
      u.lastOs,
      u.lastIp ?? "",
      u.lastCountry ?? "",
    ]);

    const csv = [headers, ...rows]
      .map((cols) =>
        cols.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tembusasn-peserta-login-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#00D2FF]">
            Analytics &amp; Tracking
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Traffic Pengunjung &amp; Data Login
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA6]">
            Pantau kunjungan website secara real-time, sumber traffic, serta siapa saja peserta
            yang sudah login ke TembusASN.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#121215] p-1 text-xs">
            {([7, 14, 30] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => fetchSummary(days)}
                disabled={loading}
                className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                  rangeDays === days
                    ? "bg-[#00D2FF] text-[#06090F] font-semibold"
                    : "text-[#9A9AA6] hover:text-white"
                }`}
              >
                {days} Hari
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => fetchSummary(rangeDays)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#121215] px-3 py-2 text-xs font-medium text-[#D4D4E0] transition-colors hover:border-[#00D2FF]/40 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-[#00D2FF]" : ""}`} />
            Segarkan
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredUsers.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#00D2FF]/35 bg-[#00D2FF]/10 px-3 py-2 text-xs font-semibold text-[#7DE2FF] transition-colors hover:bg-[#00D2FF]/20 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Migration Warning Banner if analytics tables aren't created in Supabase yet */}
      {data.migrationRequired && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div className="space-y-1">
            <p className="font-semibold text-amber-100">
              Tabel analytics belum dijalankan di Supabase
            </p>
            <p className="leading-relaxed text-amber-200/85">
              Daftar akun yang sudah login tetap ditarik otomatis dari{" "}
              <span className="font-mono text-amber-100">Supabase Auth</span>. Untuk mengaktifkan
              tracking kunjungan halaman (pageviews), sumber traffic, serta detail perangkat &amp;
              IP, jalankan SQL di{" "}
              <span className="font-mono text-amber-100">
                supabase/migrations/202612230001_analytics_tracking.sql
              </span>{" "}
              melalui Supabase SQL Editor.
            </p>
          </div>
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: `Kunjungan (${rangeDays}H)`,
            value: data.totalPageviews.toLocaleString("id-ID"),
            sub: `${data.todayPageviews} kunjungan hari ini`,
            icon: Eye,
            accent: "text-[#00D2FF]",
          },
          {
            label: `Pengunjung Unik (${rangeDays}H)`,
            value: data.uniqueVisitors.toLocaleString("id-ID"),
            sub: `${data.todayUniqueVisitors} unik hari ini • Konversi ${data.visitorToLoginRate}%`,
            icon: Globe,
            accent: "text-[#A78BFA]",
          },
          {
            label: "Akun Sudah Login",
            value: data.uniqueLoggedInUsers.toLocaleString("id-ID"),
            sub: "Total peserta unik terlacak",
            icon: Users,
            accent: "text-emerald-400",
          },
          {
            label: "Total Sesi Login",
            value: data.totalLoginEvents.toLocaleString("id-ID"),
            sub: `${data.todayLoginEvents} login tercatat hari ini`,
            icon: LogIn,
            accent: "text-amber-300",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#8C8C9A]">{card.label}</span>
                <Icon className={`h-4 w-4 ${card.accent}`} />
              </div>
              <div className="mt-3 text-2xl font-bold text-white">{card.value}</div>
              <div className="mt-1 text-[11px] text-[#787886]">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Daily Traffic Bar Chart */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Tren Traffic Harian ({rangeDays} Hari Terakhir)
            </h2>
            <p className="mt-0.5 text-xs text-[#8C8C9A]">
              Perbandingan total kunjungan halaman, pengunjung unik, dan aktivitas login.
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-[#9A9AA6]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#00D2FF]" />
              Pageviews
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#8B5CF6]" />
              Pengunjung Unik
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
              Login
            </span>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto pb-1">
          <div
            className="grid min-w-[460px] items-end gap-2 pt-8"
            style={{
              gridTemplateColumns: `repeat(${data.dailySeries.length}, minmax(0, 1fr))`,
              height: "200px",
            }}
          >
            {data.dailySeries.map((point) => {
              const viewsPct = Math.max(
                point.pageviews > 0 ? 8 : 2,
                Math.round((point.pageviews / maxDailyViews) * 100)
              );
              const uniquePct = Math.max(
                point.uniqueVisitors > 0 ? 8 : 0,
                Math.round((point.uniqueVisitors / maxDailyViews) * 100)
              );
              const loginPct = Math.max(
                point.logins > 0 ? 8 : 0,
                Math.round((point.logins / maxDailyViews) * 100)
              );
              const isHovered = hoveredDay === point.date;

              return (
                <div
                  key={point.date}
                  onMouseEnter={() => setHoveredDay(point.date)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="group relative flex h-full flex-col items-center justify-end"
                >
                  {isHovered && (
                    <div className="pointer-events-none absolute -top-2 z-20 -translate-y-full whitespace-nowrap rounded-lg border border-white/[0.14] bg-[#18181E] px-2.5 py-1.5 text-[11px] shadow-xl">
                      <div className="font-semibold text-white">{point.label}</div>
                      <div className="mt-0.5 text-[#7DE2FF]">
                        {point.pageviews} kunjungan
                      </div>
                      <div className="text-[#C4B5FD]">
                        {point.uniqueVisitors} unik
                      </div>
                      <div className="text-emerald-300">{point.logins} login</div>
                    </div>
                  )}

                  <div className="flex h-[140px] w-full items-end justify-center gap-0.5 px-0.5">
                    <div
                      className="w-full max-w-[10px] rounded-t bg-[#00D2FF]/85 transition-all group-hover:bg-[#00D2FF]"
                      style={{ height: `${viewsPct}%` }}
                    />
                    <div
                      className="w-full max-w-[10px] rounded-t bg-[#8B5CF6]/80 transition-all group-hover:bg-[#8B5CF6]"
                      style={{ height: `${uniquePct}%` }}
                    />
                    <div
                      className="w-full max-w-[8px] rounded-t bg-emerald-400/85 transition-all group-hover:bg-emerald-400"
                      style={{ height: `${loginPct}%` }}
                    />
                  </div>

                  <span className="mt-2 truncate text-[10px] text-[#7A7A88]">
                    {rangeDays === 30
                      ? point.date.endsWith("01") ||
                        Number(point.date.slice(-2)) % 5 === 0
                        ? point.label
                        : ""
                      : point.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3 Breakdown Panels: Top Pages, Referrers, Devices */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Top Pages */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B4B4C2]">
              Halaman Paling Ramai
            </h3>
            <Activity className="h-4 w-4 text-[#00D2FF]" />
          </div>
          <div className="mt-4 space-y-3">
            {data.topPages.length === 0 ? (
              <p className="text-xs text-[#6E6E7C]">Belum ada data kunjungan halaman.</p>
            ) : (
              data.topPages.map((p) => (
                <div key={p.pathname} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-mono text-[#E4E4EC]">{p.pathname}</span>
                    <span className="shrink-0 font-semibold text-white">
                      {p.views}{" "}
                      <span className="font-normal text-[#7A7A88]">({p.sharePercent}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#00D2FF] to-[#8B5CF6]"
                      style={{ width: `${Math.max(4, p.sharePercent)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Traffic Sources */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B4B4C2]">
              Sumber Traffic / Referrer
            </h3>
            <Globe className="h-4 w-4 text-[#A78BFA]" />
          </div>
          <div className="mt-4 space-y-3">
            {data.trafficSources.length === 0 ? (
              <p className="text-xs text-[#6E6E7C]">Belum ada data sumber traffic.</p>
            ) : (
              data.trafficSources.map((src) => (
                <div key={src.source} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-[#E4E4EC]">{src.source}</span>
                    <span className="shrink-0 font-semibold text-white">
                      {src.visits}{" "}
                      <span className="font-normal text-[#7A7A88]">({src.sharePercent}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-[#8B5CF6]"
                      style={{ width: `${Math.max(4, src.sharePercent)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Device Breakdown */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B4B4C2]">
              Perangkat Pengunjung
            </h3>
            <Laptop className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-4 space-y-3.5">
            {data.deviceBreakdown.map((d) => {
              const label =
                d.device === "mobile"
                  ? "Mobile (HP)"
                  : d.device === "tablet"
                    ? "Tablet"
                    : "Desktop / Laptop";
              return (
                <div key={d.device} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 text-[#E4E4EC]">
                      <DeviceIcon device={d.device} />
                      {label}
                    </span>
                    <span className="font-semibold text-white">
                      {d.count}{" "}
                      <span className="font-normal text-[#7A7A88]">({d.percent}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-emerald-400"
                      style={{ width: `${d.count > 0 ? Math.max(4, d.percent) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Detailed Tabs: Logged-in Users | Login Audit Log | Recent Visits */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#121215]">
        <div className="flex flex-col justify-between gap-3 border-b border-white/[0.08] p-4 sm:flex-row sm:items-center">
          <div className="inline-flex flex-wrap gap-1.5">
            {[
              {
                id: "users" as const,
                label: `Semua yang Pernah Login (${data.loggedInUsers.length})`,
              },
              {
                id: "logins" as const,
                label: `Log Aktivitas Login (${data.recentLogins.length})`,
              },
              {
                id: "visits" as const,
                label: `Kunjungan Terbaru (${data.recentVisits.length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === tab.id
                    ? "border border-[#00D2FF]/35 bg-[#00D2FF]/15 text-[#7DE2FF]"
                    : "border border-transparent text-[#9A9AA6] hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab !== "visits" && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7C]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama / email..."
                  className="w-48 rounded-lg border border-white/[0.1] bg-[#0A0A0C] py-1.5 pr-3 pl-8 text-xs text-white placeholder-[#666674] outline-none focus:border-[#00D2FF]/50"
                />
              </div>
              {activeTab === "users" && (
                <select
                  value={planFilter}
                  onChange={(e) => setPlanFilter(e.target.value as "all" | PlanType)}
                  className="rounded-lg border border-white/[0.1] bg-[#0A0A0C] px-2.5 py-1.5 text-xs text-[#D4D4E0] outline-none focus:border-[#00D2FF]/50"
                >
                  <option value="all">Semua Paket</option>
                  <option value="free">Gratis</option>
                  <option value="yearly">Premium 1 Tahun</option>
                  <option value="lifetime">Premium Selamanya</option>
                </select>
              )}
            </div>
          )}
        </div>

        {/* Tab 1: Unique Logged-in Users */}
        {activeTab === "users" && (
          <>
            {feedback && (
              <div
                className={`mx-4 mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                  feedback.type === "success"
                    ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                    : "border-rose-500/35 bg-rose-500/10 text-rose-200"
                }`}
              >
                {feedback.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.07] text-[11px] uppercase tracking-wider text-[#7A7A88]">
                    <th className="px-4 py-3 font-medium">Peserta</th>
                    <th className="px-4 py-3 font-medium">Atur Paket</th>
                    <th className="px-4 py-3 font-medium">Metode</th>
                    <th className="px-4 py-3 font-medium">Jumlah Login</th>
                    <th className="px-4 py-3 font-medium">Perangkat Terakhir</th>
                    <th className="px-4 py-3 font-medium">Pertama Masuk</th>
                    <th className="px-4 py-3 font-medium">Login Terakhir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-[#787886]">
                        Belum ada data peserta login yang cocok.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => {
                      const isSaving = updatingEmail === u.email;
                      const selectStyle =
                        u.planType === "lifetime"
                          ? "border-[#00D2FF]/45 bg-[#00D2FF]/12 text-[#7DE2FF]"
                          : u.planType === "yearly"
                            ? "border-emerald-500/45 bg-emerald-500/12 text-emerald-300"
                            : "border-white/[0.12] bg-[#0A0A0C] text-[#C8C8D4]";

                      return (
                        <tr key={u.email} className="hover:bg-white/[0.02]">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-white">{u.fullName}</div>
                            <div className="text-[11px] text-[#8C8C9A]">{u.email}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="inline-flex items-center gap-1.5">
                              <select
                                aria-label={`Atur paket ${u.email}`}
                                value={u.planType}
                                disabled={isSaving}
                                onChange={(e) =>
                                  handlePlanChange(u, e.target.value as PlanType)
                                }
                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold outline-none transition-colors focus:border-[#00D2FF] disabled:opacity-60 ${selectStyle}`}
                              >
                                <option value="free" className="bg-[#121215] text-white">
                                  Gratis (Rp 0)
                                </option>
                                <option value="yearly" className="bg-[#121215] text-white">
                                  1 Tahun (Rp 10rb)
                                </option>
                                <option value="lifetime" className="bg-[#121215] text-white">
                                  Selamanya (Rp 25rb)
                                </option>
                              </select>
                              {isSaving && (
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#00D2FF]" />
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">{methodBadge(u.authMethod)}</td>
                          <td className="px-4 py-3 font-mono font-semibold text-white">
                            {u.loginCount}x
                          </td>
                          <td className="px-4 py-3">
                            <div className="inline-flex items-center gap-1.5 text-[#D4D4E0]">
                              <DeviceIcon device={u.lastDevice} />
                              <span>
                                {u.lastBrowser} • {u.lastOs}
                              </span>
                            </div>
                            {(u.lastIp || u.lastCountry) && (
                              <div className="mt-0.5 font-mono text-[10px] text-[#6E6E7C]">
                                {u.lastIp ?? "-"} {u.lastCountry ? `(${u.lastCountry})` : ""}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-[#A8A8B6]">
                            {formatDateTime(u.firstLoginAt)}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-white">{formatTimeAgo(u.lastLoginAt)}</div>
                            <div className="text-[10px] text-[#787886]">
                              {formatDateTime(u.lastLoginAt)}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Tab 2: Chronological Login Audit Log */}
        {activeTab === "logins" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.07] text-[11px] uppercase tracking-wider text-[#7A7A88]">
                  <th className="px-4 py-3 font-medium">Waktu</th>
                  <th className="px-4 py-3 font-medium">Akun</th>
                  <th className="px-4 py-3 font-medium">Metode</th>
                  <th className="px-4 py-3 font-medium">Paket</th>
                  <th className="px-4 py-3 font-medium">Perangkat &amp; IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredLogins.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-[#787886]">
                      Belum ada log aktivitas login.
                    </td>
                  </tr>
                ) : (
                  filteredLogins.map((ev) => (
                    <tr key={ev.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-white">{formatDateTime(ev.createdAt)}</div>
                        <div className="text-[10px] text-[#787886]">
                          {formatTimeAgo(ev.createdAt)}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-white">{ev.fullName}</div>
                        <div className="text-[11px] text-[#8C8C9A]">{ev.email}</div>
                      </td>
                      <td className="px-4 py-3">{methodBadge(ev.authMethod)}</td>
                      <td className="px-4 py-3">{planBadge(ev.planType)}</td>
                      <td className="px-4 py-3">
                        <div className="inline-flex items-center gap-1.5 text-[#D4D4E0]">
                          <DeviceIcon device={ev.deviceType} />
                          <span>
                            {ev.browser} • {ev.os}
                          </span>
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-[#6E6E7C]">
                          {ev.ipAddress ?? "IP lokal"}{" "}
                          {ev.country ? `• ${ev.country}` : ""}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Recent Page Visits Live Feed */}
        {activeTab === "visits" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.07] text-[11px] uppercase tracking-wider text-[#7A7A88]">
                  <th className="px-4 py-3 font-medium">Waktu</th>
                  <th className="px-4 py-3 font-medium">Halaman</th>
                  <th className="px-4 py-3 font-medium">Status Pengunjung</th>
                  <th className="px-4 py-3 font-medium">Sumber</th>
                  <th className="px-4 py-3 font-medium">Perangkat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {data.recentVisits.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-[#787886]">
                      Belum ada kunjungan halaman yang tercatat.
                    </td>
                  </tr>
                ) : (
                  data.recentVisits.map((v) => (
                    <tr key={v.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 whitespace-nowrap text-[#D4D4E0]">
                        {formatDateTime(v.createdAt)}
                      </td>
                      <td className="px-4 py-3 font-mono font-medium text-white">
                        {v.pathname}
                      </td>
                      <td className="px-4 py-3">
                        {v.userId ? (
                          <span className="inline-flex rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                            Sudah Login
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full border border-white/[0.1] bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#9A9AA6]">
                            Tamu ({v.visitorId.slice(0, 6)})
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#B4B4C2]">
                        {v.utmSource
                          ? `UTM: ${v.utmSource}`
                          : v.referrer
                            ? v.referrer.replace(/^https?:\/\//, "").slice(0, 32)
                            : "Langsung"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-[#D4D4E0]">
                          <DeviceIcon device={v.deviceType} />
                          {v.browser} • {v.os}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
