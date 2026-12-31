/**
 * Konverter resmi EMVCo / Bank Indonesia QRIS Statis → QRIS Dinamis.
 * Mendukung QRIS GoPay Merchant, BRI, BNI, BCA, DANA Bisnis, Mandiri, dll.
 * Murni TypeScript (aman dipakai di Server maupun Client).
 */

export interface QrisTlvItem {
  tag: string;
  value: string;
}

export interface QrisInspectResult {
  valid: boolean;
  reason?: string;
  merchantName: string | null;
  merchantCity: string | null;
  isDynamic: boolean;
  amount: number | null;
  crcValid: boolean;
  normalizedPayload: string;
}

/**
 * CRC-16/CCITT-FALSE sesuai spesifikasi EMVCo MPM QR Code:
 * Polynomial 0x1021, Initial value 0xFFFF, no reflection, no final XOR.
 */
export function computeCrc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= (payload.charCodeAt(i) & 0xff) << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function parseEmvTlv(raw: string): QrisTlvItem[] | null {
  const clean = raw.trim();
  if (clean.length < 16) return null;

  const items: QrisTlvItem[] = [];
  let i = 0;

  while (i < clean.length) {
    if (i + 4 > clean.length) return null;
    const tag = clean.slice(i, i + 2);
    const lenStr = clean.slice(i + 2, i + 4);
    if (!/^\d{2}$/.test(tag) || !/^\d{2}$/.test(lenStr)) return null;

    const len = Number.parseInt(lenStr, 10);
    const valueStart = i + 4;
    const valueEnd = valueStart + len;
    if (valueEnd > clean.length) return null;

    const value = clean.slice(valueStart, valueEnd);
    items.push({ tag, value });
    i = valueEnd;
  }

  return items;
}

function serializeTlv(items: QrisTlvItem[]): string {
  return items
    .map((item) => `${item.tag}${String(item.value.length).padStart(2, "0")}${item.value}`)
    .join("");
}

export function inspectQrisPayload(rawPayload: string | null | undefined): QrisInspectResult {
  const normalized = (rawPayload ?? "").trim().replace(/\r?\n/g, "");
  if (!normalized) {
    return {
      valid: false,
      reason: "Payload QRIS kosong.",
      merchantName: null,
      merchantCity: null,
      isDynamic: false,
      amount: null,
      crcValid: false,
      normalizedPayload: "",
    };
  }

  if (!normalized.startsWith("000201")) {
    return {
      valid: false,
      reason: "Format QRIS tidak valid (harus diawali 000201).",
      merchantName: null,
      merchantCity: null,
      isDynamic: false,
      amount: null,
      crcValid: false,
      normalizedPayload: normalized,
    };
  }

  const items = parseEmvTlv(normalized);
  if (!items || items.length < 5) {
    return {
      valid: false,
      reason: "Struktur tag EMVCo QRIS terpotong atau tidak lengkap.",
      merchantName: null,
      merchantCity: null,
      isDynamic: false,
      amount: null,
      crcValid: false,
      normalizedPayload: normalized,
    };
  }

  const crcItem = items[items.length - 1];
  let crcValid = false;
  if (crcItem && crcItem.tag === "63" && crcItem.value.length === 4) {
    const bodyWithoutCrc = normalized.slice(0, normalized.length - 4);
    crcValid = computeCrc16Ccitt(bodyWithoutCrc) === crcItem.value.toUpperCase();
  }

  const map = new Map<string, string>();
  for (const item of items) {
    if (!map.has(item.tag)) map.set(item.tag, item.value);
  }

  const poi = map.get("01") ?? "11";
  const amountRaw = map.get("54");
  const parsedAmount = amountRaw ? Number(amountRaw) : null;

  return {
    valid: crcValid,
    reason: crcValid ? undefined : "Checksum CRC-16 QRIS tidak cocok.",
    merchantName: map.get("59")?.trim() || null,
    merchantCity: map.get("60")?.trim() || null,
    isDynamic: poi === "12",
    amount: parsedAmount && Number.isFinite(parsedAmount) ? parsedAmount : null,
    crcValid,
    normalizedPayload: normalized,
  };
}

export function isEmvQrisString(rawPayload: string | null | undefined): boolean {
  if (!rawPayload || !rawPayload.startsWith("000201")) return false;
  return inspectQrisPayload(rawPayload).valid;
}

/**
 * Mengubah payload QRIS Statis menjadi QRIS Dinamis dengan nominal terkunci (Rp).
 * - Mengubah tag 01 menjadi "12" (Dynamic QR)
 * - Menghapus tag 54 & 63 lama jika ada
 * - Menyisipkan tag 54 (Transaction Amount) sebelum tag 58 (Country Code)
 * - Menghitung ulang CRC-16/CCITT-FALSE pada tag 63
 */
export function buildDynamicQrisPayload(staticPayload: string, amountIdr: number): string {
  const cleanAmount = Math.round(amountIdr);
  if (!Number.isFinite(cleanAmount) || cleanAmount < 100) {
    throw new Error("Nominal QRIS minimal Rp 100.");
  }

  const info = inspectQrisPayload(staticPayload);
  if (!info.valid) {
    throw new Error(info.reason ?? "Payload QRIS statis tidak valid.");
  }

  const items = parseEmvTlv(info.normalizedPayload);
  if (!items) {
    throw new Error("Gagal membaca tag EMVCo QRIS.");
  }

  const nextItems: QrisTlvItem[] = [];
  let hasPoi = false;

  for (const item of items) {
    // Buang tag 54 (amount lama) dan tag 63 (CRC lama)
    if (item.tag === "54" || item.tag === "63") continue;

    if (item.tag === "01") {
      hasPoi = true;
      nextItems.push({ tag: "01", value: "12" });
      continue;
    }

    nextItems.push(item);
  }

  if (!hasPoi) {
    // Sisipkan tepat setelah tag 00
    nextItems.splice(1, 0, { tag: "01", value: "12" });
  }

  // Sisipkan tag 54 tepat setelah tag 53 (Currency 360) atau sebelum tag 58 (Country ID)
  const amountTag: QrisTlvItem = { tag: "54", value: String(cleanAmount) };
  const idx53 = nextItems.findIndex((x) => x.tag === "53");
  const idx58 = nextItems.findIndex((x) => x.tag === "58");
  if (idx53 !== -1) {
    nextItems.splice(idx53 + 1, 0, amountTag);
  } else if (idx58 !== -1) {
    nextItems.splice(idx58, 0, amountTag);
  } else {
    nextItems.push(amountTag);
  }

  const payloadWithoutCrc = `${serializeTlv(nextItems)}6304`;
  const crc = computeCrc16Ccitt(payloadWithoutCrc);
  return `${payloadWithoutCrc}${crc}`;
}
