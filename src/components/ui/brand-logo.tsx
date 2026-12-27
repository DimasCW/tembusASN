import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  className?: string;
  showWordmark?: boolean;
}

/**
 * Logo resmi TembusASN — konsep "3 Pilar SKD":
 * Tiga batang (TWK, TIU, TKP) yang melampaui garis Passing Grade
 * dalam warna editorial Forest Emerald & Warm Paper.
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
        className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-[#0D655E] bg-[#0F766E] transition-transform duration-200 group-hover:-translate-y-0.5"
      >
        <svg
          width="19"
          height="19"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
        >
          {/* Garis Ambang Batas (Passing Grade) */}
          <line
            x1="5"
            y1="23.6"
            x2="35"
            y2="23.6"
            stroke="#99F6E4"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.6"
          />
          {/* Zona dasar di bawah Passing Grade */}
          <rect x="7.4" y="25.6" width="6.2" height="6.6" rx="1.6" fill="#FAF9F5" opacity="0.34" />
          <rect x="16.9" y="25.6" width="6.2" height="6.6" rx="1.6" fill="#FAF9F5" opacity="0.44" />
          <rect x="26.4" y="25.6" width="6.2" height="6.6" rx="1.6" fill="#FAF9F5" opacity="0.55" />
          {/* 3 Pilar SKD (TWK, TIU, TKP) melampaui Passing Grade */}
          <rect x="7.4" y="16.2" width="6.2" height="5.6" rx="1.6" fill="#FAF9F5" opacity="0.86" />
          <rect x="16.9" y="12" width="6.2" height="9.8" rx="1.6" fill="#FAF9F5" opacity="0.94" />
          <rect x="26.4" y="7.6" width="6.2" height="14.2" rx="1.6" fill="#FFFFFF" />
        </svg>
      </span>
      {showWordmark && (
        <span className="text-[17px] font-bold tracking-tight">
          <span className="text-[#18181B] dark:text-[#F4F3EE]">Tembus</span>
          <span className="text-[#0F766E] dark:text-[#2DD4BF]">ASN</span>
        </span>
      )}
    </Link>
  );
}
