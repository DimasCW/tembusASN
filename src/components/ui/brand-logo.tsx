import { useId } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  className?: string;
  showWordmark?: boolean;
}

/**
 * Logo resmi TembusASN — konsep "3 Pilar SKD":
 * Tiga batang (TWK, TIU, TKP) yang seluruhnya melesat menembus garis Passing Grade.
 */
export function BrandLogo({
  href = "/",
  className,
  showWordmark = true,
}: BrandLogoProps) {
  const gradId = useId();

  return (
    <Link
      href={href}
      aria-label="TembusASN — Beranda"
      className={cn("group inline-flex items-center gap-2.5 select-none", className)}
    >
      <span
        data-preserve-dark="true"
        className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-gradient-to-br from-[#00D2FF]/20 via-[#121215] to-[#8B5CF6]/25 shadow-[0_0_20px_-4px_rgba(0,210,255,0.5)] transition-transform duration-200 group-hover:scale-105"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={gradId}
              x1="8"
              y1="22"
              x2="32"
              y2="8"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#00D2FF" />
              <stop offset="100%" stopColor="#67E8F9" />
            </linearGradient>
          </defs>
          {/* Garis Ambang Batas (Passing Grade) */}
          <line
            x1="5"
            y1="23.6"
            x2="35"
            y2="23.6"
            stroke="#00D2FF"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.45"
          />
          {/* Zona dasar di bawah Passing Grade */}
          <rect x="7.4" y="25.4" width="6.2" height="6.8" rx="1.7" fill="#8B5CF6" opacity="0.6" />
          <rect x="16.9" y="25.4" width="6.2" height="6.8" rx="1.7" fill="#8B5CF6" opacity="0.72" />
          <rect x="26.4" y="25.4" width="6.2" height="6.8" rx="1.7" fill="#8B5CF6" opacity="0.85" />
          {/* 3 Pilar SKD (TWK, TIU, TKP) menembus Passing Grade */}
          <rect x="7.4" y="16.4" width="6.2" height="5.4" rx="1.7" fill={`url(#${gradId})`} opacity="0.85" />
          <rect x="16.9" y="12.2" width="6.2" height="9.6" rx="1.7" fill={`url(#${gradId})`} opacity="0.93" />
          <rect x="26.4" y="7.8" width="6.2" height="14" rx="1.7" fill={`url(#${gradId})`} />
        </svg>
      </span>
      {showWordmark && (
        <span className="text-[17px] font-bold tracking-tight">
          <span className="text-white">Tembus</span>
          <span className="text-[#00D2FF]">ASN</span>
        </span>
      )}
    </Link>
  );
}
