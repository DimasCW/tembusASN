"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const navLinks = [
  { label: "Coba Soal", href: "/#simulasi" },
  { label: "Formasi", href: "/formasi" },
  { label: "Prediktor", href: "/prediktor" },
  { label: "Referral", href: "/#referral" },
  { label: "Panduan", href: "/belajar" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#E7E4DC] bg-[#FAF9F5]/90 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#111110]/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo className="shrink-0" />

        <nav
          className="hidden items-center gap-7 lg:flex"
          aria-label="Navigasi utama"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-sm font-medium text-[#52525B] transition-colors hover:text-[#18181B] dark:text-[#A8A69E] dark:hover:text-[#F4F3EE]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <ThemeToggle compact className="h-9 w-9" />
          <Link
            href="/login"
            className="whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium text-[#3F3F46] transition-colors hover:bg-[#EFECE4] hover:text-[#18181B] dark:text-[#D4D3CC] dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            Masuk
          </Link>
          <Link
            href="/login?mode=register"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] dark:bg-[#0F766E] dark:hover:bg-[#14B8A6] dark:hover:text-[#091311]"
          >
            Mulai Gratis
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <ThemeToggle compact className="h-9 w-9" />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2DFD5] bg-white text-[#3F3F46] dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#D4D3CC]"
            aria-label="Toggle menu navigasi"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E7E4DC] bg-[#FAF9F5] px-4 py-4 dark:border-white/[0.08] dark:bg-[#151513] lg:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#3F3F46] hover:bg-[#EFECE4] hover:text-[#18181B] dark:text-[#D4D3CC] dark:hover:bg-white/[0.06] dark:hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-[#E7E4DC] pt-4 dark:border-white/[0.08]">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-[#DDD9CE] bg-white px-4 py-2.5 text-center text-sm font-medium text-[#18181B] dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-white"
            >
              Masuk Akun
            </Link>
            <Link
              href="/login?mode=register"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Mulai Latihan Gratis
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
