export type ExpenseCategory =
  | "server_domain"
  | "ads_marketing"
  | "tools_ai"
  | "content_design"
  | "operational"
  | "other";

export interface AdminExpenseItem {
  id: string;
  date: string; // YYYY-MM-DD (WIB)
  title: string;
  category: ExpenseCategory;
  amount: number;
  note: string | null;
  isRecurring: boolean;
  createdAt: string;
  updatedAt: string;
}

export const EXPENSE_CATEGORIES: Array<{
  id: ExpenseCategory;
  label: string;
  shortLabel: string;
  color: string;
  examples: string;
}> = [
  {
    id: "server_domain",
    label: "Server, Hosting & Domain",
    shortLabel: "Server & Domain",
    color: "#1D4ED8",
    examples: "Domain .my.id, Vercel, Supabase, VPS, Cloudflare",
  },
  {
    id: "ads_marketing",
    label: "Iklan & Promosi (Ads)",
    shortLabel: "Iklan & Ads",
    color: "#4F46E5",
    examples: "Meta Ads, TikTok Ads, Boost Threads/IG, Endorse",
  },
  {
    id: "tools_ai",
    label: "AI & Software Tools",
    shortLabel: "AI & Tools",
    color: "#0284C7",
    examples: "Langganan AI, API, MacroDroid Pro, Canva Pro",
  },
  {
    id: "content_design",
    label: "Konten & Desain",
    shortLabel: "Konten & Desain",
    color: "#D97706",
    examples: "Pembuatan soal, video promosi, aset grafis",
  },
  {
    id: "operational",
    label: "Operasional & Admin",
    shortLabel: "Operasional",
    color: "#0D9488",
    examples: "Kuota/HP khusus QRIS, biaya admin bank, listrik",
  },
  {
    id: "other",
    label: "Modal & Biaya Lain-lain",
    shortLabel: "Lain-lain",
    color: "#64748B",
    examples: "Pengeluaran tak terduga & modal pendukung lainnya",
  },
];
