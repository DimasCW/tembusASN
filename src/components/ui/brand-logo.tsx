import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  className?: string;
  showWordmark?: boolean;
}

/**
 * Logo resmi TembusASN — konsep "3 Pilar SKD":
 * Tiga batang (TWK, TIU, TKP) yang melampaui garis Passing Grade (kuning stabilo)
 * di atas emblem Biru Tinta klasik (#1D4ED8).
 */
export function BrandLogo({
  href = "/",
  className,
  showWordmark = true,
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      aria-label="TembusASN — Beranda"
      className={cn("group inline-flex items-center gap-2.5 select-none", className)}
    >
      <span
        data-preserve-dark="true"
        className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-[#1E40AF] bg-[#1D4ED8] transition-transform duration-200 group-hover:-translate-y-0.5"
      >
        <svg
          width="19"
          height="19"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
        >
          {/* Garis Ambang Batas (Passing Grade — aksen stabilo kuning tipis) */}
          <line
            x1="5"
            y1="23.6"
            x2="35"
            y2="23.6"
            stroke="#FDE047"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.9"
          />
          {/* Zona dasar di bawah Passing Grade */}
          <rect x="7.4" y="25.8" width="6.2" height="6.4" rx="1.5" fill="#FFFFFF" opacity="0.34" />
          <rect x="16.9" y="25.8" width="6.2" height="6.4" rx="1.5" fill="#FFFFFF" opacity="0.45" />
          <rect x="26.4" y="25.8" width="6.2" height="6.4" rx="1.5" fill="#FFFFFF" opacity="0.56" />
          {/* 3 Pilar SKD (TWK, TIU, TKP) melampaui Passing Grade */}
          <rect x="7.4" y="16.2" width="6.2" height="5.4" rx="1.5" fill="#FFFFFF" opacity="0.88" />
          <rect x="16.9" y="12" width="6.2" height="9.6" rx="1.5" fill="#FFFFFF" opacity="0.94" />
          <rect x="26.4" y="7.6" width="6.2" height="14" rx="1.5" fill="#FFFFFF" />
        </svg>
      </span>
      {showWordmark && (
        <span className="text-[17px] font-bold tracking-tight">
          <span className="text-[#0F172A] dark:text-[#F8FAFC]">Tembus</span>
          <span className="text-[#1D4ED8] dark:text-[#60A5FA]">ASN</span>
        </span>
      )}
    </Link>
  );
}
