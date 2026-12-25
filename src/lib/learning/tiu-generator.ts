import type { OptionKey } from "@/lib/types/database";

export type TiuGymCategory =
  | "ALL"
  | "pecahan"
  | "deret"
  | "perbandingan"
  | "kecepatan"
  | "aljabar";

export interface GeneratedTiuQuestion {
  id: string;
  category: Exclude<TiuGymCategory, "ALL">;
  categoryLabel: string;
  prompt: string;
  options: Array<{ key: OptionKey; text: string }>;
  correctKey: OptionKey;
  trick: string;
}

const KEYS: OptionKey[] = ["A", "B", "C", "D", "E"];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickOne<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildNumericOptions(
  correct: number,
  deltas: number[],
  format: (n: number) => string = (n) => n.toLocaleString("id-ID")
): { options: Array<{ key: OptionKey; text: string }>; correctKey: OptionKey } {
  const unique = new Set<number>([correct]);
  for (const d of shuffle(deltas)) {
    if (unique.size >= 5) break;
    const candidate = correct + d;
    if (candidate > 0) unique.add(candidate);
  }
  let bump = 1;
  while (unique.size < 5) {
    unique.add(correct + bump * 3);
    bump++;
  }
  const shuffled = shuffle(Array.from(unique));
  const correctIdx = shuffled.indexOf(correct);
  return {
    options: shuffled.map((val, i) => ({ key: KEYS[i], text: format(val) })),
    correctKey: KEYS[correctIdx],
  };
}

function genPecahan(): GeneratedTiuQuestion {
  const specials = [
    { label: "12,5%", num: 1, den: 8, hint: "12,5% = 1/8 → cukup bagi 8!" },
    { label: "37,5%", num: 3, den: 8, hint: "37,5% = 3/8 → bagi 8 lalu kali 3!" },
    { label: "62,5%", num: 5, den: 8, hint: "62,5% = 5/8 → bagi 8 lalu kali 5!" },
    { label: "25%", num: 1, den: 4, hint: "25% = 1/4 → cukup bagi 4!" },
    { label: "75%", num: 3, den: 4, hint: "75% = 3/4 → bagi 4 lalu kali 3!" },
    { label: "16,67%", num: 1, den: 6, hint: "16,67% = 1/6 → cukup bagi 6!" },
    { label: "33,33%", num: 1, den: 3, hint: "33,33% = 1/3 → cukup bagi 3!" },
    { label: "66,67%", num: 2, den: 3, hint: "66,67% = 2/3 → bagi 3 lalu kali 2!" },
  ] as const;

  const sp = pickOne(specials);
  const mult = randInt(3, 18) * 4;
  const base = sp.den * mult;
  const ans = sp.num * mult;
  const { options, correctKey } = buildNumericOptions(ans, [-12, -8, -4, 4, 8, 12, 16]);

  return {
    id: crypto.randomUUID(),
    category: "pecahan",
    categoryLabel: "Pecahan & Persen Istimewa",
    prompt: `Berapakah nilai dari ${sp.label} × ${base.toLocaleString("id-ID")}?`,
    options,
    correctKey,
    trick: `Hafalkan pecahan istimewa: ${sp.hint} (${base} ÷ ${sp.den} = ${mult}, lalu × ${sp.num} = ${ans}).`,
  };
}

function genDeret(): GeneratedTiuQuestion {
  const patternType = randInt(1, 3);
  if (patternType === 1) {
    // Deret bertingkat (selisih naik +d)
    const start = randInt(3, 15);
    const step0 = randInt(2, 6);
    const inc = randInt(2, 4);
    const seq = [start];
    for (let i = 0; i < 5; i++) {
      seq.push(seq[seq.length - 1] + step0 + i * inc);
    }
    const ans = seq[5];
    const shown = seq.slice(0, 5);
    const { options, correctKey } = buildNumericOptions(ans, [-6, -3, -2, 2, 3, 5, 7]);
    return {
      id: crypto.randomUUID(),
      category: "deret",
      categoryLabel: "Deret Angka Bertingkat",
      prompt: `Tentukan angka selanjutnya pada deret: ${shown.join(", ")}, ...`,
      options,
      correctKey,
      trick: `Pola selisih bertingkat +${inc}: selisih antar suku adalah +${step0}, +${step0 + inc}, +${step0 + 2 * inc}, +${step0 + 3 * inc}, maka berikutnya +${step0 + 4 * inc} → ${shown[4]} + ${step0 + 4 * inc} = ${ans}.`,
    };
  }

  if (patternType === 2) {
    // Pola ×2 + k
    const a = randInt(2, 6);
    const k = pickOne([-1, 1, 2, 3]);
    const seq = [a];
    for (let i = 0; i < 4; i++) {
      seq.push(seq[seq.length - 1] * 2 + k);
    }
    const ans = seq[4];
    const shown = seq.slice(0, 4);
    const { options, correctKey } = buildNumericOptions(ans, [-8, -4, -2, 2, 4, 6]);
    return {
      id: crypto.randomUUID(),
      category: "deret",
      categoryLabel: "Deret Pola Perkalian",
      prompt: `Angka yang tepat untuk melengkapi deret ${shown.join(", ")}, ... adalah?`,
      options,
      correctKey,
      trick: `Cek rasio lompatan cepat: tiap suku dikali 2 lalu ${k >= 0 ? `ditambah ${k}` : `dikurang ${Math.abs(k)}`}. Jadi ${shown[3]} × 2 ${k >= 0 ? `+ ${k}` : `- ${Math.abs(k)}`} = ${ans}.`,
    };
  }

  // Pola 2 larik selang-seling
  const a1 = randInt(4, 12);
  const d1 = randInt(3, 6);
  const b1 = randInt(20, 35);
  const d2 = randInt(2, 5);
  const shown = [a1, b1, a1 + d1, b1 - d2, a1 + 2 * d1, b1 - 2 * d2];
  const ans = a1 + 3 * d1;
  const { options, correctKey } = buildNumericOptions(ans, [-5, -3, -2, 2, 4, 6]);
  return {
    id: crypto.randomUUID(),
    category: "deret",
    categoryLabel: "Deret 2 Larik Selang-Seling",
    prompt: `Lanjutkan deret berikut: ${shown.join(", ")}, ...`,
    options,
    correctKey,
    trick: `Jika angka naik-turun, langsung pisah jadi 2 larik! Larik ganjil (${a1}, ${a1 + d1}, ${a1 + 2 * d1}, ...) selalu +${d1}, maka suku berikutnya = ${a1 + 2 * d1} + ${d1} = ${ans}.`,
  };
}

function genPerbandingan(): GeneratedTiuQuestion {
  const inverse = Math.random() > 0.35;
  if (inverse) {
    const h2 = pickOne([6, 8, 9, 10, 12, 15]);
    const factor = randInt(2, 4);
    const p1 = h2 * randInt(1, 2);
    const h1 = factor * pickOne([3, 4, 5]);
    // Ensure divisible cleanly: p2 = (p1 * h1) / h2
    const safeH2 = pickOne([6, 8, 10, 12]);
    const p2 = randInt(8, 20);
    const totalWork = safeH2 * p2;
    const h1Clean = pickOne(
      [15, 16, 18, 20, 24, 30].filter((d) => totalWork % d === 0 && d !== safeH2)
    );
    const p1Clean = h1Clean ? totalWork / h1Clean : p1;
    const finalH1 = h1Clean ?? h1;
    const finalP2 = h1Clean ? p2 : Math.round((p1 * h1) / h2);
    const finalH2 = h1Clean ? safeH2 : h2;

    if (h1Clean) {
      const { options, correctKey } = buildNumericOptions(
        finalP2,
        [-4, -2, -1, 1, 2, 4, 6],
        (n) => `${n} orang`
      );
      return {
        id: crypto.randomUUID(),
        category: "perbandingan",
        categoryLabel: "Perbandingan Berbalik Nilai",
        prompt: `Suatu proyek diselesaikan oleh ${p1Clean} pekerja dalam ${finalH1} hari. Jika proyek ingin selesai dalam ${finalH2} hari, berapa total pekerja yang dibutuhkan?`,
        options,
        correctKey,
        trick: `Berbalik nilai → KALI LURUS! Orang₁ × Hari₁ = Orang₂ × Hari₂ → (${p1Clean} × ${finalH1}) ÷ ${finalH2} = ${totalWork} ÷ ${finalH2} = ${finalP2} orang.`,
      };
    }
  }

  // Perbandingan senilai
  const unitPrice = randInt(4, 15) * 1000;
  const qty1 = randInt(3, 7);
  const qty2 = qty1 + randInt(3, 8);
  const price1 = unitPrice * qty1;
  const ans = unitPrice * qty2;
  const { options, correctKey } = buildNumericOptions(
    ans,
    [-unitPrice * 2, -unitPrice, unitPrice, unitPrice * 2, unitPrice * 3],
    (n) => `Rp ${n.toLocaleString("id-ID")}`
  );
  return {
    id: crypto.randomUUID(),
    category: "perbandingan",
    categoryLabel: "Perbandingan Senilai",
    prompt: `Harga ${qty1} buah buku modul SKD adalah Rp ${price1.toLocaleString("id-ID")}. Berapa harga untuk ${qty2} buku yang sama?`,
    options,
    correctKey,
    trick: `Cari harga 1 satuan dulu: Rp ${price1.toLocaleString("id-ID")} ÷ ${qty1} = Rp ${unitPrice.toLocaleString("id-ID")}, lalu × ${qty2} = Rp ${ans.toLocaleString("id-ID")}.`,
  };
}

function genKecepatan(): GeneratedTiuQuestion {
  const mode = Math.random() > 0.45 ? "papasan" : "jarak";
  if (mode === "papasan") {
    const v1 = randInt(4, 7) * 10;
    const v2 = randInt(5, 8) * 10;
    const hours = pickOne([2, 3, 4]);
    const dist = (v1 + v2) * hours;
    const { options, correctKey } = buildNumericOptions(
      hours * 60,
      [-60, -30, -15, 15, 30, 45, 60],
      (m) => (m % 60 === 0 ? `${m / 60} jam` : `${Math.floor(m / 60)} jam ${m % 60} menit`)
    );
    return {
      id: crypto.randomUUID(),
      category: "kecepatan",
      categoryLabel: "Kecepatan Berpapasan",
      prompt: `Mobil A (${v1} km/jam) dan Mobil B (${v2} km/jam) berangkat bersamaan dari dua kota berjarak ${dist} km dan saling mendekat. Setelah berapa lama keduanya berpapasan?`,
      options,
      correctKey,
      trick: `Berpapasan → jumlahkan kecepatan! t = Jarak ÷ (V₁ + V₂) = ${dist} ÷ (${v1} + ${v2}) = ${dist} ÷ ${v1 + v2} = ${hours} jam.`,
    };
  }

  const v = randInt(5, 9) * 10;
  const tHours = pickOne([2, 3, 4, 5]);
  const dist = v * tHours;
  const { options, correctKey } = buildNumericOptions(
    dist,
    [-40, -20, -10, 10, 20, 30, 50],
    (n) => `${n} km`
  );
  return {
    id: crypto.randomUUID(),
    category: "kecepatan",
    categoryLabel: "Jarak, Kecepatan & Waktu",
    prompt: `Sebuah kereta melaju konstan dengan kecepatan ${v} km/jam selama ${tHours} jam tanpa berhenti. Berapa total jarak yang ditempuh?`,
    options,
    correctKey,
    trick: `Segitiga J-K-W: Jarak = Kecepatan × Waktu = ${v} × ${tHours} = ${dist} km.`,
  };
}

function genAljabar(): GeneratedTiuQuestion {
  const mode = Math.random() > 0.5 ? "diffSquares" : "linear";
  if (mode === "diffSquares") {
    const b = randInt(12, 48);
    const diff = pickOne([2, 3, 4, 5]);
    const a = b + diff;
    const ans = a * a - b * b;
    const { options, correctKey } = buildNumericOptions(ans, [-20, -10, -4, 4, 10, 20]);
    return {
      id: crypto.randomUUID(),
      category: "aljabar",
      categoryLabel: "Trik Selisih Kuadrat",
      prompt: `Hitung cepat nilai dari ${a}² − ${b}² = ...`,
      options,
      correctKey,
      trick: `Jangan dikuadratkan manual! Pakai a² − b² = (a + b)(a − b) = (${a + b}) × (${diff}) = ${ans}.`,
    };
  }

  const a = randInt(2, 6);
  const x = randInt(4, 15);
  const b = randInt(3, 18);
  const rhs = a * x - b;
  const { options, correctKey } = buildNumericOptions(x, [-3, -2, -1, 1, 2, 3, 4]);
  return {
    id: crypto.randomUUID(),
    category: "aljabar",
    categoryLabel: "Persamaan Linear Kilat",
    prompt: `Jika ${a}x − ${b} = ${rhs}, berapakah nilai x?`,
    options,
    correctKey,
    trick: `Pindah −${b} ke kanan jadi +${b}: ${a}x = ${rhs} + ${b} = ${rhs + b} → x = ${rhs + b} ÷ ${a} = ${x}.`,
  };
}

export function generateTiuQuestion(category: TiuGymCategory = "ALL"): GeneratedTiuQuestion {
  const chosen: Exclude<TiuGymCategory, "ALL"> =
    category === "ALL"
      ? pickOne(["pecahan", "deret", "perbandingan", "kecepatan", "aljabar"] as const)
      : category;

  switch (chosen) {
    case "pecahan":
      return genPecahan();
    case "deret":
      return genDeret();
    case "perbandingan":
      return genPerbandingan();
    case "kecepatan":
      return genKecepatan();
    case "aljabar":
      return genAljabar();
  }
}
