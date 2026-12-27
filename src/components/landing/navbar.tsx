"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const navLinks = [
  { label: "Simulasi", href: "/#simulasi" },
  { label: "Formasi", href: "/formasi" },
  { label: "Prediktor", href: "/prediktor" },
  { label: "Program", href: "/#program" },
  { label: "Referral", href: "/#referral" },
  { label: "Panduan", href: "/belajar" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#0A0A0C]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo className="shrink-0" />

        {/* Desktop Nav — Ringkas 1 baris anti-wrap */}
        <nav
          className="hidden items-center gap-6 lg:flex xl:gap-8"
          aria-label="Navigasi utama"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-sm font-medium text-[#9A9AA6] transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <ThemeToggle compact className="h-9 w-9" />
          <Link
            href="/login"
            className="whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium text-[#C8C8D2] transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            Masuk
          </Link>
          <Link
            href="/login?mode=register"
            className="btn-glow inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2 text-sm font-semibold text-[#06090F] transition-all hover:brightness-110"
          >
            Coba Gratis
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Mobile / Tablet Trigger (< 1024px) */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <ThemeToggle compact className="h-9 w-9" />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#C8C8D2]"
            aria-label="Toggle menu navigasi"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#0A0A0C]/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#C8C8D2] hover:bg-white/[0.05] hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-white/[0.08] pt-4">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-center text-sm font-medium text-white"
            >
              Masuk Akun
            </Link>
            <Link
              href="/login?mode=register"
              onClick={() => setMobileOpen(false)}
              className="btn-glow inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-[#06090F]"
            >
              Coba Semua Program Gratis
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
