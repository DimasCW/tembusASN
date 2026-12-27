"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Library,
  History,
  Trophy,
  UserCircle2,
  LogOut,
  Menu,
  X,
  Crown,
  Sparkles,
  CalendarRange,
  ShieldCheck,
  Swords,
  Zap,
  Award,
  BookX,
  Bookmark,
  Building2,
  Calculator,
  Gift,
  Gauge,
  Grid3x3,
  Heart,
  Layers,
  CalendarCheck2,
  MessageCircle,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { siteConfig, type PlanType } from "@/lib/config";

interface SidebarShellProps {
  userName: string;
  userEmail: string;
  userRole: "user" | "admin";
  planType: PlanType;
  isPremium: boolean;
  totalPackages: number;
  editionYears: number[];
  children: React.ReactNode;
}

export function SidebarShell({
  userName,
  userEmail,
  userRole,
  planType,
  isPremium,
  totalPackages,
  editionYears,
  children,
}: SidebarShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const mainNav = [
    { label: "Ringkasan", href: "/dashboard", icon: LayoutGrid },
    {
      label: "Tes Kilat 10m",
      href: "/dashboard/diagnostik",
      icon: Gauge,
      badge: "15 Soal",
    },
    {
      label: "Arena By-1",
      href: "/dashboard/arena",
      icon: Swords,
      badge: "⚔️",
    },
    {
      label: "Mode Survival",
      href: "/dashboard/survival",
      icon: Heart,
      badge: "❤️",
    },
    {
      label: "Tryout Akbar",
      href: "/dashboard/akbar",
      icon: Award,
      badge: "Event",
    },
    {
      label: "Katalog Tryout",
      href: "/dashboard/packages",
      icon: Library,
      badge: `${totalPackages}`,
    },
    {
      label: "Mode Drilling",
      href: "/dashboard/drilling",
      icon: Zap,
      badge: "Baru",
    },
    { label: "Riwayat Ujian", href: "/dashboard/history", icon: History },
    { label: "Peringkat", href: "/dashboard/leaderboard", icon: Trophy },
    { label: "Info Formasi", href: "/formasi", icon: Building2, badge: "24" },
  ];

  const juaraNav = [
    {
      label: "Prediktor SKB",
      href: "/dashboard/prediktor",
      icon: Sparkles,
      badge: "Wrapped",
      isProBadge: false,
    },
    {
      label: "Gym Hitung TIU",
      href: "/dashboard/tiu-gym",
      icon: Calculator,
      badge: isPremium ? "∞" : "10/h",
      isProBadge: !isPremium,
    },
    {
      label: "Peta Kisi-Kisi",
      href: "/dashboard/heatmap",
      icon: Grid3x3,
      badge: isPremium ? "18" : "3 Free",
      isProBadge: !isPremium,
    },
    {
      label: "Bank Salah",
      href: "/dashboard/mistakes",
      icon: BookX,
      badge: isPremium ? "SR" : "#01",
      isProBadge: false,
    },
    {
      label: "Flashcard Sakti",
      href: "/dashboard/flashcards",
      icon: Layers,
      badge: "48+🎧",
      isProBadge: false,
    },
    {
      label: "Catatan H-3",
      href: "/dashboard/notes",
      icon: Bookmark,
      badge: "H-3",
      isProBadge: false,
    },
    {
      label: "Roadmap 30H",
      href: "/dashboard/roadmap",
      icon: CalendarCheck2,
      badge: "30H",
      isProBadge: false,
    },
  ];

  const accountNav = [
    { label: "Undang & Cuan", href: "/dashboard/referral", icon: Gift },
    { label: "Profil & Akses", href: "/dashboard/profile", icon: UserCircle2 },
    ...(userRole === "admin"
      ? [{ label: "Admin Studio", href: "/admin", icon: ShieldCheck }]
      : []),
  ];

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("") || "TA";

  const activeTitle =
    [...mainNav, ...juaraNav, ...accountNav].find((item) =>
      item.href === "/dashboard"
        ? pathname === "/dashboard"
        : pathname.startsWith(item.href)
    )?.label ?? "Dashboard";

  const latestEdition = editionYears.length > 0 ? Math.max(...editionYears) : 2026;
  const earliestEdition = editionYears.length > 0 ? Math.min(...editionYears) : 2026;
  const editionRangeLabel =
    earliestEdition === latestEdition
      ? `CPNS ${latestEdition}`
      : `CPNS ${earliestEdition}–${latestEdition}`;

  function renderNavContent(closeDrawer?: () => void) {
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Sidebar Brand Header */}
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.08] px-4">
            <BrandLogo href="/dashboard" />
            {closeDrawer && (
              <button
                type="button"
                onClick={closeDrawer}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9A9AA6] hover:bg-white/[0.06] hover:text-white lg:hidden"
                aria-label="Tutup sidebar"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Primary Menu */}
          <div className="flex-1 overflow-y-auto px-3 py-4">
            <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5E5E6C]">
              Menu Utama
            </p>
            <nav className="mt-2 space-y-1" aria-label="Menu utama dashboard">
              {mainNav.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeDrawer}
                    className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                      active
                        ? "border border-white/[0.09] bg-white/[0.07] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                        : "border border-transparent text-[#9A9AA6] hover:bg-white/[0.04] hover:text-[#E4E4EC]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 transition-colors ${
                          active ? "text-[#00D2FF]" : "text-[#70707E] group-hover:text-[#B8B8C6]"
                        }`}
                      />
                      {item.label}
                    </span>
                    {item.badge && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          active
                            ? "bg-[#00D2FF]/15 text-[#7DE2FF]"
                            : "bg-white/[0.05] text-[#7E7E8E]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Ruang Belajar (Learning Accelerator) */}
            <div className="mt-5">
              <div className="flex items-center justify-between px-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5E5E6C]">
                  Ruang Belajar
                </p>
              </div>
              <nav className="mt-2 space-y-1" aria-label="Fitur juara belajar">
                {juaraNav.map((item) => {
                  const Icon = item.icon;
                  const active = pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeDrawer}
                      className={`group flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                        active
                          ? "border border-white/[0.09] bg-white/[0.07] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                          : "border border-transparent text-[#9A9AA6] hover:bg-white/[0.04] hover:text-[#E4E4EC]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 transition-colors ${
                            active ? "text-[#00D2FF]" : "text-[#70707E] group-hover:text-[#B8B8C6]"
                          }`}
                        />
                        {item.label}
                      </span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          item.isProBadge
                            ? "bg-amber-500/15 text-amber-300"
                            : active
                              ? "bg-[#00D2FF]/15 text-[#7DE2FF]"
                              : "bg-white/[0.05] text-[#7E7E8E]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Quick Edition Filter Shortcuts */}
            {editionYears.length > 0 && (
              <div className="mt-6">
                <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5E5E6C]">
                  Edisi CPNS
                </p>
                <div className="mt-2 space-y-1">
                  {editionYears.map((year) => (
                    <Link
                      key={year}
                      href={`/dashboard/packages?year=${year}`}
                      onClick={closeDrawer}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#8C8C9A] transition-colors hover:bg-white/[0.04] hover:text-white"
                    >
                      <span className="flex items-center gap-2.5">
                        <CalendarRange className="h-3.5 w-3.5 text-[#666674]" />
                        Edisi CPNS {year}
                      </span>
                      {(year === 2026 || year === 2027) && (
                        <span className="rounded-full bg-[#00D2FF]/15 px-1.5 py-0.5 text-[9px] font-semibold text-[#7DE2FF]">
                          Aktif
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Account Section */}
            <div className="mt-6">
              <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5E5E6C]">
                Akun
              </p>
              <nav className="mt-2 space-y-1" aria-label="Menu akun">
                {accountNav.map((item) => {
                  const Icon = item.icon;
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeDrawer}
                      className={`group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                        active
                          ? "border border-white/[0.09] bg-white/[0.07] text-white"
                          : "border border-transparent text-[#9A9AA6] hover:bg-white/[0.04] hover:text-[#E4E4EC]"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          active ? "text-[#00D2FF]" : "text-[#70707E] group-hover:text-[#B8B8C6]"
                        }`}
                      />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>

        {/* Bottom User Profile & Subtle Access Link */}
        <div className="shrink-0 border-t border-white/[0.08] p-3">
          <a
            href={siteConfig.community.whatsappGroupUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeDrawer}
            className="mb-2 flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/[0.07] px-3 py-2 text-xs transition-colors hover:border-emerald-400/45 hover:bg-emerald-500/15"
          >
            <span className="flex items-center gap-2 font-medium text-emerald-200">
              <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
              Grup WA Pejuang
            </span>
            <span className="text-[10px] font-semibold text-emerald-300">Gabung →</span>
          </a>

          {!isPremium && (
            <Link
              href="/pricing"
              onClick={closeDrawer}
              className="mb-2.5 flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs transition-colors hover:border-[#00D2FF]/35 hover:bg-[#00D2FF]/[0.06]"
            >
              <span className="flex items-center gap-2 font-medium text-[#D4D4E0]">
                <Sparkles className="h-3.5 w-3.5 text-[#00D2FF]" />
                Buka Akses Penuh
              </span>
              <span className="text-[10px] text-[#7E7E8E]">Info →</span>
            </Link>
          )}

          <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#121216] px-2.5 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#00D2FF]/25 to-[#8B5CF6]/35 text-xs font-bold text-white ring-1 ring-white/10">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">{userName}</p>
                <p className="truncate text-[10px] text-[#7A7A88]">
                  {isPremium
                    ? planType === "lifetime"
                      ? "Akses Selamanya"
                      : "Akses 1 Tahun"
                    : userEmail}
                </p>
              </div>
            </div>

            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                title="Keluar"
                aria-label="Keluar dari akun"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8C8C9A] transition-colors hover:bg-white/[0.06] hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0A0A0C]">
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden w-[256px] shrink-0 border-r border-white/[0.08] bg-[#0D0D10] lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {renderNavContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[272px] border-r border-white/[0.1] bg-[#0D0D10] shadow-2xl">
            {renderNavContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-[256px]">
        {/* Slim Sticky Workspace Topbar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-white/[0.08] bg-[#0A0A0C]/80 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#C8C8D2] hover:text-white lg:hidden"
              aria-label="Buka menu sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h2 className="text-sm font-semibold text-white">{activeTitle}</h2>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <span className="hidden items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-[#9A9AA6] sm:inline-flex">
              <CalendarRange className="h-3 w-3 text-[#00D2FF]" />
              {editionRangeLabel}
            </span>

            {isPremium ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/35 bg-[#00D2FF]/15 px-2.5 py-1 text-[11px] font-semibold text-[#7DE2FF]">
                <Crown className="h-3 w-3" />
                {planType === "lifetime" ? "Selamanya" : "1 Tahun"}
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-white/[0.09] bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-[#B4B4C2]">
                Akun Reguler
              </span>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
