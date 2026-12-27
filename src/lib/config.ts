/**
 * Konfigurasi terpusat TembusASN.
 * Ubah nama brand, harga, atau aturan Passing Grade cukup dari file ini.
 */
export const siteConfig = {
  name: "TembusASN",
  tagline: "Ruang latihan CAT SKD CPNS yang rapi dan terukur",
  description:
    "Latihan SKD CPNS berstandar CAT BKN (110 soal TWK, TIU Figural bergambar, dan TKP skala 1–5) dengan timer 100 menit, cek Passing Grade otomatis, dan pembahasan yang enak dibaca dari nol.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://tembusasn.my.id",
  supportEmail: "halo@tembusasn.my.id",

  /** Aturan akses pembahasan akun gratis: hanya paket dalam daftar ini yang pembahasannya terbuka gratis */
  freeTeaserQuestionCount: 0,
  freeExplanationSlugs: [
    "tryout-skd-super-hots-2026-paket-01",
    "tryout-skd-super-hots-2027-paket-01",
  ] as readonly string[],

  /** Harga & periode paket berlangganan */
  plans: {
    free: {
      id: "free" as const,
      name: "Akun Gratis",
      price: 0,
      periodLabel: "Selamanya",
      durationDays: null,
      description:
        "Bisa langsung kerjakan 30 paket tryout (3.300 soal) beserta semua alat belajarnya. Pembahasan lengkap gratis di Paket #01 (edisi 2026 & 2027).",
    },
    yearly: {
      id: "yearly" as const,
      name: "Akses 1 Tahun",
      price: 15_000,
      periodLabel: "/ tahun",
      durationDays: 365,
      description:
        "Buka semua 63 paket (30 paket reguler + 33 paket VIP sesuai KepmenPANRB 674/2026), pembahasan lengkap dengan diagram, dan latihan tanpa batas selama setahun.",
    },
    lifetime: {
      id: "lifetime" as const,
      name: "Akses Selamanya",
      price: 35_000,
      periodLabel: "sekali bayar",
      durationDays: null,
      badge: "Paling Awet",
      description:
        "Isinya sama persis dengan paket 1 tahun, cuma bayar sekali saja dan aktif terus sampai periode CPNS berikutnya.",
    },
  },

  /** Rekening Transfer Manual & Konfirmasi WhatsApp Admin */
  manualPayment: {
    whatsappNumber: "6281371758592",
    whatsappDisplay: "0813-7175-8592",
    bankAccounts: [
      {
        bank: "BRI",
        accountNumber: "785401013476533",
        accountHolder: "DIMAS CHANDRA WINATA",
      },
      {
        bank: "BNI",
        accountNumber: "2121472597",
        accountHolder: "DIMAS CHANDRA WINATA",
      },
    ],
  },

  /** Komunitas WhatsApp Pejuang TembusASN */
  community: {
    whatsappGroupUrl:
      process.env.NEXT_PUBLIC_WA_COMMUNITY_URL ||
      "https://chat.whatsapp.com/GVyFyfwVh7o3dU5N0ISAdp?s=cl&p=a&iam=2",
    channelName: "Grup WA Pejuang CPNS",
  },

  /** Target Zona Aman Perankingan 3x Formasi (di atas PG minimal 311) */
  safeZoneTargets: {
    total: 420,
    TWK: 100,
    TIU: 125,
    TKP: 195,
  },

  /** Program Referral & Bagi Hasil (Opsi 1: Diskon Teman + Komisi Pengajak) */
  referral: {
    cookieName: "tembusasn_ref",
    cookieMaxAgeDays: 30,
    minWithdrawAmount: 25_000,
    yearly: {
      discount: 2_000, // Teman bayar Rp 13.000 (hemat Rp 2.000)
      commission: 4_000, // Pengajak dapat Rp 4.000
    },
    lifetime: {
      discount: 3_000, // Teman bayar Rp 32.000 (hemat Rp 3.000)
      commission: 10_000, // Pengajak dapat Rp 10.000
    },
  },

  /** Standar default SKD CPNS BKN */
  skdDefaults: {
    totalQuestions: 110,
    durationMinutes: 100,
    composition: {
      TWK: { count: 30, passingGrade: 65, maxScore: 150 },
      TIU: { count: 35, passingGrade: 80, maxScore: 175 },
      TKP: { count: 45, passingGrade: 166, maxScore: 225 },
    },
    maxTotalScore: 550,
  },
} as const;

export type PlanType = "free" | "yearly" | "lifetime";

export function formatRupiah(amount: number): string {
  if (amount === 0) return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function hasFreeExplanationAccess(slug: string | null | undefined): boolean {
  if (!slug) return false;
  return siteConfig.freeExplanationSlugs.includes(slug);
}

export function isPremiumActive(
  planType: PlanType | null | undefined,
  premiumUntil: string | null | undefined
): boolean {
  if (planType === "lifetime") return true;
  if (planType === "yearly" && premiumUntil) {
    return new Date(premiumUntil).getTime() > Date.now();
  }
  return false;
}
