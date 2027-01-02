"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  Gift,
  LayoutDashboard,
  FolderKanban,
  Receipt,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}

const adminNav = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Traffic & Login", href: "/admin/analytics", icon: Activity },
  { label: "Paket & Bank Soal", href: "/admin/packages", icon: FolderKanban },
  { label: "Analitik & Transaksi", href: "/admin/transactions", icon: Receipt },
  { label: "Referral & Cair", href: "/admin/referrals", icon: Gift },
];

export function AdminShell({ adminName, adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeTitle =
    adminNav.find((item) =>
      item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)
    )?.label ?? "Admin Studio";

  function renderSidebar(closeDrawer?: () => void) {
    return (
      <div className="flex h-full flex-col justify-between">
        <div>
          <div className="flex h-14 items-center justify-between border-b border-white/[0.08] px-4">
            <div className="flex items-center gap-2">
              <BrandLogo href="/admin" />
              <span className="rounded-md border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C4B5FD]">
                Admin
              </span>
            </div>
            {closeDrawer && (
              <button
                type="button"
                onClick={closeDrawer}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9A9AA6] hover:bg-white/[0.06] hover:text-white lg:hidden"
                aria-label="Tutup menu admin"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="px-3 pt-5">
            <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5E5E6C]">
              Admin Studio
            </p>
            <nav className="mt-2 space-y-1">
              {adminNav.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeDrawer}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                      active
                        ? "border border-white/[0.09] bg-white/[0.07] text-white"
                        : "border border-transparent text-[#9A9AA6] hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${active ? "text-[#00D2FF]" : "text-[#70707E]"}`}
                    />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="space-y-3 border-t border-white/[0.08] p-3">
          <Link
            href="/dashboard"
            onClick={closeDrawer}
            className="flex items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 py-2.5 text-xs font-medium text-[#D4D4E0] transition-colors hover:border-[#00D2FF]/35 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#00D2FF]" />
            Kembali ke Ruang Peserta
          </Link>

          <div className="rounded-xl border border-white/[0.06] bg-[#121216] px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-[#A78BFA]" />
              <span className="truncate">{adminName}</span>
            </div>
            <p className="mt-0.5 truncate text-[10px] text-[#7A7A88]">{adminEmail}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0A0A0C]">
      <aside className="hidden w-[256px] shrink-0 border-r border-white/[0.08] bg-[#0D0D10] lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {renderSidebar()}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[272px] border-r border-white/[0.1] bg-[#0D0D10] shadow-2xl">
            {renderSidebar(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-[256px]">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-white/[0.08] bg-[#0A0A0C]/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#C8C8D2] lg:hidden"
              aria-label="Buka menu admin"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h2 className="text-sm font-semibold text-white">{activeTitle}</h2>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <span className="rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 px-2.5 py-1 text-[11px] font-semibold text-[#C4B5FD]">
              Mode Pengelola
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
