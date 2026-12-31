/**
 * Parser notifikasi pembayaran masuk (GoPay Merchant / GoBiz / BRImo / BNI / DANA Bisnis)
 * untuk auto-konfirmasi MacroDroid → Webhook TembusASN.
 */

export interface ParsedNotificationResult {
  ok: boolean;
  amount: number | null;
  source: string;
  isIgnoredOutgoing: boolean;
  reason?: string;
}

const OUTGOING_OR_SETTLEMENT_PATTERNS = [
  /pencairan/i,
  /disbursement/i,
  /settlement/i,
  /ditransfer ke rekening/i,
  /transfer keluar/i,
  /berhasil dikirim/i,
  /kirim uang/i,
  /saldo terpotong/i,
  /tarik dana/i,
  /tarik tunai/i,
  /withdraw/i,
  /pembelian\s+/i,
  /pembayaran ke\s+/i,
  /top\s*up\s+berhasil/i,
  /bayar\s+tagihan/i,
  /promo|cashback|voucher|diskon/i,
];

const INCOMING_HINT_PATTERNS = [
  /diterima/i,
  /menerima/i,
  /pembayaran\s+qris/i,
  /transaksi\s+qris/i,
  /qris\s+berhasil/i,
  /dana\s+masuk/i,
  /uang\s+masuk/i,
  /saldo\s+masuk/i,
  /pembayaran\s+masuk/i,
  /payment\s+received/i,
  /telah\s+membayar/i,
  /sudah\s+bayar/i,
];

function parseNumericToken(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Buang desimal ,00 atau .00 di akhir (format Rupiah Indonesia: 15.237,00 atau 15,237.00)
  let cleaned = trimmed.replace(/[,.]\d{2}$/, "");
  // Hapus pemisah ribuan titik/koma/spasi
  cleaned = cleaned.replace(/[.,\s]/g, "");
  if (!/^\d+$/.test(cleaned)) return null;

  const value = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(value) || value < 1_000 || value > 10_000_000) {
    return null;
  }
  return value;
}

export function extractRupiahAmountFromText(text: string): number | null {
  const normalized = text.replace(/\u00A0/g, " ").trim();
  if (!normalized) return null;

  // Prioritas 1: nominal dengan prefix Rp / IDR (contoh: "Rp15.237", "Rp 15.237,00", "IDR 35,142")
  const currencyRegex =
    /(?:Rp\.?|IDR)\s*([0-9]{1,3}(?:[.,][0-9]{3})+(?:[.,][0-9]{2})?|[0-9]{4,8}(?:[.,][0-9]{2})?)/gi;

  for (const match of normalized.matchAll(currencyRegex)) {
    const parsed = parseNumericToken(match[1] ?? "");
    if (parsed !== null) return parsed;
  }

  // Prioritas 2: nominal setelah kata kunci "sebesar" / "senilai" / "nominal"
  const keywordRegex =
    /(?:sebesar|senilai|nominal|jumlah)\s*[:=]?\s*(?:Rp\.?|IDR)?\s*([0-9]{1,3}(?:[.,][0-9]{3})+(?:[.,][0-9]{2})?|[0-9]{4,8})/gi;
  for (const match of normalized.matchAll(keywordRegex)) {
    const parsed = parseNumericToken(match[1] ?? "");
    if (parsed !== null) return parsed;
  }

  return null;
}

export function parsePaymentNotification(input: {
  title?: string | null;
  text?: string | null;
  app?: string | null;
  amount?: number | string | null;
}): ParsedNotificationResult {
  const source = (input.app ?? "").trim() || "gopay_merchant";
  const combined = `${input.title ?? ""} ${input.text ?? ""}`.trim();

  // Jika MacroDroid mengirim angka nominal secara eksplisit
  if (input.amount !== undefined && input.amount !== null && String(input.amount).trim() !== "") {
    const direct =
      typeof input.amount === "number"
        ? Math.round(input.amount)
        : parseNumericToken(String(input.amount));
    if (direct && direct >= 1_000 && direct <= 10_000_000) {
      return {
        ok: true,
        amount: direct,
        source,
        isIgnoredOutgoing: false,
      };
    }
  }

  if (!combined) {
    return {
      ok: false,
      amount: null,
      source,
      isIgnoredOutgoing: false,
      reason: "Isi notifikasi kosong.",
    };
  }

  const hasIncomingHint = INCOMING_HINT_PATTERNS.some((re) => re.test(combined));
  const looksOutgoing = OUTGOING_OR_SETTLEMENT_PATTERNS.some((re) => re.test(combined));

  // Tolak notifikasi pencairan/keluar/promo agar tidak salah memicu aktivasi
  if (looksOutgoing && !hasIncomingHint) {
    return {
      ok: false,
      amount: null,
      source,
      isIgnoredOutgoing: true,
      reason: "Notifikasi terdeteksi bukan pembayaran masuk pelanggan (keluar/pencairan/promo).",
    };
  }

  // Untuk keamanan ekstra terhadap pencairan GoPay Merchant ("Pencairan dana Rp... diterima di rekening")
  if (/pencairan|settlement|disbursement/i.test(combined)) {
    return {
      ok: false,
      amount: null,
      source,
      isIgnoredOutgoing: true,
      reason: "Notifikasi pencairan/settlement saldo diabaikan.",
    };
  }

  const amount = extractRupiahAmountFromText(combined);
  if (amount === null) {
    return {
      ok: false,
      amount: null,
      source,
      isIgnoredOutgoing: false,
      reason: "Nominal Rupiah tidak ditemukan di teks notifikasi.",
    };
  }

  return {
    ok: true,
    amount,
    source,
    isIgnoredOutgoing: false,
  };
}
