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
      badge: "15",
    },
    {
      label: "Arena By-1",
      href: "/dashboard/arena",
      icon: Swords,
      badge: "Live",
    },
    {
      label: "Mode Survival",
      href: "/dashboard/survival",
      icon: Heart,
      badge: "3x",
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
    },
    { label: "Riwayat Ujian", href: "/dashboard/history", icon: History },
    { label: "Peringkat", href: "/dashboard/leaderboard", icon: Trophy },
    { label: "Info Formasi", href: "/formasi", icon: Building2, badge: "24" },
  ];

  const studyNav = [
    {
      label: "Prediktor SKB",
      href: "/dashboard/prediktor",
      icon: Sparkles,
      badge: "Baru",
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
      label: "Flashcard Audio",
      href: "/dashboard/flashcards",
      icon: Layers,
      badge: "48",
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

  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase() ?? "")
      .join("") || "TA";

  const activeTitle =
    [...mainNav, ...studyNav, ...accountNav].find((item) =>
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
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#EAE7DF] px-4 dark:border-white/[0.08]">
            <BrandLogo href="/dashboard" />
            {closeDrawer && (
              <button
                type="button"
                onClick={closeDrawer}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F3F1EA] hover:text-[#18181B] dark:text-[#A8A69E] dark:hover:bg-white/[0.06] dark:hover:text-white lg:hidden"
                aria-label="Tutup sidebar"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Primary Menu */}
          <div className="flex-1 overflow-y-auto px-3 py-4">
            <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#71717A] dark:text-[#78766E]">
              Utama
            </p>
            <nav className="mt-2 space-y-0.5" aria-label="Menu utama dashboard">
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
                    className={`group flex items-center justify-between rounded-xl px-3 py-2 text-[13.5px] font-medium transition-colors ${
                      active
                        ? "border border-[#CCFBF1] bg-[#F0FDFA] text-[#0F766E] dark:border-[#2DD4BF]/25 dark:bg-[#0F766E]/20 dark:text-[#5EEAD4]"
                        : "border border-transparent text-[#52525B] hover:bg-[#F5F3EC] hover:text-[#18181B] dark:text-[#A8A69E] dark:hover:bg-white/[0.04] dark:hover:text-[#F4F3EE]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 transition-colors ${
                          active
                            ? "text-[#0F766E] dark:text-[#2DD4BF]"
                            : "text-[#71717A] group-hover:text-[#3F3F46] dark:text-[#78766E] dark:group-hover:text-[#D4D3CC]"
                        }`}
                      />
                      {item.label}
                    </span>
                    {item.badge && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          active
                            ? "bg-white/80 text-[#0F766E] dark:bg-[#0F766E]/35 dark:text-[#5EEAD4]"
                            : "bg-[#F3F1EA] text-[#71717A] dark:bg-white/[0.06] dark:text-[#8E8C84]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Alat Belajar */}
            <div className="mt-5">
              <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#71717A] dark:text-[#78766E]">
                Alat Belajar
              </p>
              <nav className="mt-2 space-y-0.5" aria-label="Alat belajar">
                {studyNav.map((item) => {
                  const Icon = item.icon;
                  const active = pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeDrawer}
                      className={`group flex items-center justify-between rounded-xl px-3 py-2 text-[13.5px] font-medium transition-colors ${
                        active
                          ? "border border-[#CCFBF1] bg-[#F0FDFA] text-[#0F766E] dark:border-[#2DD4BF]/25 dark:bg-[#0F766E]/20 dark:text-[#5EEAD4]"
                          : "border border-transparent text-[#52525B] hover:bg-[#F5F3EC] hover:text-[#18181B] dark:text-[#A8A69E] dark:hover:bg-white/[0.04] dark:hover:text-[#F4F3EE]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 transition-colors ${
                            active
                              ? "text-[#0F766E] dark:text-[#2DD4BF]"
                              : "text-[#71717A] group-hover:text-[#3F3F46] dark:text-[#78766E] dark:group-hover:text-[#D4D3CC]"
                          }`}
                        />
                        {item.label}
                      </span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          item.isProBadge
                            ? "bg-[#FEF3C7] text-[#B45309] dark:bg-amber-500/15 dark:text-amber-300"
                            : active
                              ? "bg-white/80 text-[#0F766E] dark:bg-[#0F766E]/35 dark:text-[#5EEAD4]"
                              : "bg-[#F3F1EA] text-[#71717A] dark:bg-white/[0.06] dark:text-[#8E8C84]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Edisi CPNS */}
            {editionYears.length > 0 && (
              <div className="mt-5">
                <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#71717A] dark:text-[#78766E]">
                  Edisi CPNS
                </p>
                <div className="mt-2 space-y-0.5">
                  {editionYears.map((year) => (
                    <Link
                      key={year}
                      href={`/dashboard/packages?year=${year}`}
                      onClick={closeDrawer}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#52525B] transition-colors hover:bg-[#F5F3EC] hover:text-[#18181B] dark:text-[#A8A69E] dark:hover:bg-white/[0.04] dark:hover:text-white"
                    >
                      <span className="flex items-center gap-2.5">
                        <CalendarRange className="h-3.5 w-3.5 text-[#71717A] dark:text-[#78766E]" />
                        Edisi CPNS {year}
                      </span>
                      {(year === 2026 || year === 2027) && (
                        <span className="rounded-md bg-[#ECFDF5] px-1.5 py-0.5 text-[9px] font-semibold text-[#0F766E] dark:bg-[#0F766E]/20 dark:text-[#2DD4BF]">
                          Aktif
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Akun */}
            <div className="mt-5">
              <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#71717A] dark:text-[#78766E]">
                Akun
              </p>
              <nav className="mt-2 space-y-0.5" aria-label="Menu akun">
                {accountNav.map((item) => {
                  const Icon = item.icon;
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeDrawer}
                      className={`group flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-colors ${
                        active
                          ? "border border-[#CCFBF1] bg-[#F0FDFA] text-[#0F766E] dark:border-[#2DD4BF]/25 dark:bg-[#0F766E]/20 dark:text-[#5EEAD4]"
                          : "border border-transparent text-[#52525B] hover:bg-[#F5F3EC] hover:text-[#18181B] dark:text-[#A8A69E] dark:hover:bg-white/[0.04] dark:hover:text-[#F4F3EE]"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          active
                            ? "text-[#0F766E] dark:text-[#2DD4BF]"
                            : "text-[#71717A] group-hover:text-[#3F3F46] dark:text-[#78766E] dark:group-hover:text-[#D4D3CC]"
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

        {/* Bottom User Profile */}
        <div className="shrink-0 border-t border-[#EAE7DF] p-3 dark:border-white/[0.08]">
          <a
            href={siteConfig.community.whatsappGroupUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeDrawer}
            className="mb-2 flex items-center justify-between rounded-xl border border-[#CCFBF1] bg-[#F0FDFA] px-3 py-2 text-xs transition-colors hover:bg-[#CCFBF1]/60 dark:border-[#2DD4BF]/25 dark:bg-[#0F766E]/15 dark:hover:bg-[#0F766E]/25"
          >
            <span className="flex items-center gap-2 font-medium text-[#0F766E] dark:text-[#5EEAD4]">
              <MessageCircle className="h-3.5 w-3.5" />
              Grup WA Pejuang
            </span>
            <span className="text-[10px] font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              Gabung →
            </span>
          </a>

          {!isPremium && (
            <Link
              href="/pricing"
              onClick={closeDrawer}
              className="mb-2.5 flex items-center justify-between rounded-xl border border-[#E4E0D5] bg-[#FAF9F5] px-3 py-2 text-xs transition-colors hover:border-[#0F766E]/35 hover:bg-[#F0FDFA] dark:border-white/[0.09] dark:bg-white/[0.03] dark:hover:border-[#2DD4BF]/35"
            >
              <span className="flex items-center gap-2 font-medium text-[#18181B] dark:text-[#F4F3EE]">
                <Crown className="h-3.5 w-3.5 text-[#B45309] dark:text-amber-300" />
                Lihat Akses Penuh
              </span>
              <span className="text-[10px] text-[#71717A] dark:text-[#9E9C94]">Rp 15rb →</span>
            </Link>
          )}

          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#EAE7DF] bg-[#FAF9F5] px-2.5 py-2 dark:border-white/[0.08] dark:bg-[#1C1C19]">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F766E] text-xs font-bold text-white">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#18181B] dark:text-white">
                  {userName}
                </p>
                <p className="truncate text-[10px] text-[#71717A] dark:text-[#9E9C94]">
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
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#71717A] transition-colors hover:bg-[#EFECE4] hover:text-[#BE123C] dark:text-[#9E9C94] dark:hover:bg-white/[0.06] dark:hover:text-rose-300"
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
    <div className="flex min-h-screen bg-[#FAF9F5] text-[#18181B] dark:bg-[#111110] dark:text-[#F4F3EE]">
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden w-[256px] shrink-0 border-r border-[#E7E4DC] bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block dark:border-white/[0.08] dark:bg-[#161614]">
        {renderNavContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[272px] border-r border-[#E7E4DC] bg-white shadow-2xl dark:border-white/[0.1] dark:bg-[#161614]">
            {renderNavContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-[256px]">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#E7E4DC] bg-[#FAF9F5]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-white/[0.08] dark:bg-[#111110]/90">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2DFD5] bg-white text-[#3F3F46] hover:text-[#18181B] dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#D4D3CC] lg:hidden"
              aria-label="Buka menu sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h2 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F3EE]">
              {activeTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <span className="hidden items-center gap-1.5 rounded-lg border border-[#E4E0D5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#52525B] sm:inline-flex dark:border-white/[0.09] dark:bg-white/[0.03] dark:text-[#A8A69E]">
              <CalendarRange className="h-3 w-3 text-[#0F766E] dark:text-[#2DD4BF]" />
              {editionRangeLabel}
            </span>

            {isPremium ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#CCFBF1] bg-[#F0FDFA] px-2.5 py-1 text-[11px] font-semibold text-[#0F766E] dark:border-[#2DD4BF]/30 dark:bg-[#0F766E]/20 dark:text-[#5EEAD4]">
                <Crown className="h-3 w-3" />
                {planType === "lifetime" ? "Selamanya" : "1 Tahun"}
              </span>
            ) : (
              <span className="inline-flex items-center rounded-lg border border-[#E4E0D5] bg-[#F3F1EA] px-2.5 py-1 text-[11px] font-medium text-[#52525B] dark:border-white/[0.09] dark:bg-white/[0.05] dark:text-[#A8A69E]">
                Akun Gratis
              </span>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
