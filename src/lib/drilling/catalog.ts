import type { SubtestType } from "@/lib/types/database";

export type DrillSubtestFilter = "ALL" | SubtestType;
export type DrillMode = "instant" | "sprint";

export interface DrillTopicOption {
  id: string;
  label: string;
  description: string;
  keywords: string[];
  highlight?: boolean;
}

export const DRILL_TOPICS_BY_SUBTEST: Record<DrillSubtestFilter, DrillTopicOption[]> = {
  ALL: [
    {
      id: "ALL",
      label: "Campuran SKD (TWK + TIU + TKP)",
      description: "Latihan acak lintas seluruh subtes Super HOTS",
      keywords: [],
    },
  ],
  TWK: [
    {
      id: "ALL",
      label: "Semua Topik TWK",
      description: "Campuran seluruh kisi-kisi TWK penalaran",
      keywords: [],
    },
    {
      id: "pilar",
      label: "Pilar Negara & UUD 1945",
      description: "Pasal UUD 1945, Putusan MK, DPR/MPR/DPD/KY/BPK",
      keywords: ["pilar", "uud", "pasal", "mk", "dpr", "mpr", "dpd", "ky", "bpk", "nkri", "otonomi"],
    },
    {
      id: "pancasila",
      label: "Pancasila & Pengamalan Sila",
      description: "Nilai dasar, instrumental, praksis & beda Sila 2 vs 5",
      keywords: ["pancasila", "sila", "ideologi"],
    },
    {
      id: "integritas",
      label: "Integritas & Etika ASN",
      description: "Gratifikasi, konflik kepentingan & whistleblowing",
      keywords: ["integritas", "gratifikasi", "korupsi", "etik", "konflik kepentingan"],
    },
    {
      id: "nasionalisme",
      label: "Nasionalisme & Bhinneka",
      description: "Persatuan bangsa, sejarah & tantangan polarisasi",
      keywords: ["nasionalisme", "bhinneka", "sejarah", "patriot"],
    },
    {
      id: "bela",
      label: "Bela Negara & Ketahanan Siber",
      description: "Peran nonmiliter ASN, Komcad & anti-radikalisme",
      keywords: ["bela negara", "siber", "komponen cadangan", "pertahanan", "radikalisme"],
    },
    {
      id: "bahasa",
      label: "Bahasa Indonesia (EYD V)",
      description: "Kalimat efektif, ejaan baku, imbuhan & paragraf",
      keywords: ["bahasa", "kalimat", "eyd", "ejaan", "paragraf", "baku"],
    },
  ],
  TIU: [
    {
      id: "ALL",
      label: "Semua Topik TIU",
      description: "Campuran verbal, logika, numerik & figural visual",
      keywords: [],
    },
    {
      id: "figural",
      label: "Figural Visual (Matriks, Serial & Analogi)",
      description: "Penalaran Matriks (KepmenPANRB 674/2026), Serial, Analogi Gambar & Rotasi A–E",
      keywords: ["figural", "matriks"],
      highlight: true,
    },
    {
      id: "silogisme",
      label: "Silogisme & Penalaran Induktif",
      description: "Penalaran induktif (KepmenPANRB 674/2026), 3–5 premis, kontraposisi & De Morgan",
      keywords: ["silogisme", "logika", "induktif"],
    },
    {
      id: "analitis",
      label: "Penalaran Analitis",
      description: "Duduk melingkar, gedung lantai, jadwal & penugasan",
      keywords: ["analitis", "melingkar", "lantai", "urutan", "penugasan", "penjadwalan", "shift"],
    },
    {
      id: "deret",
      label: "Deret Angka, Huruf & Pecahan",
      description: "Selisih tingkat tiga, pola prima, Pell & larik ganda",
      keywords: ["deret", "barisan"],
    },
    {
      id: "numerik",
      label: "Numerik & Perbandingan 2–3 Data",
      description: "Perbandingan kuantitatif 2–3 data (674/2026), kecepatan, proyek pekerja & peluang",
      keywords: [
        "numerik",
        "kecepatan",
        "berpapasan",
        "menyusul",
        "perbandingan",
        "kuantitatif",
        "aljabar",
        "peluang",
        "kombinatorika",
        "geometri",
        "aritmatika",
        "campuran",
        "anggaran",
        "spltv",
      ],
    },
    {
      id: "analogi",
      label: "Relasi & Penalaran Verbal",
      description: "Penguatan logika hubungan makna lintas sains, hukum & tata kelola (bonus pengayaan)",
      keywords: ["analogi"],
    },
  ],
  TKP: [
    {
      id: "ALL",
      label: "Semua Topik TKP",
      description: "Campuran seluruh 6 aspek ASN BerAKHLAK skala 1–5",
      keywords: [],
    },
    {
      id: "pelayanan",
      label: "Pelayanan Publik",
      description: "Dilema antrean, kelompok rentan, komplain viral & SOP",
      keywords: ["pelayanan publik"],
    },
    {
      id: "jejaring",
      label: "Jejaring Kerja",
      description: "Kolaborasi lintas unit, negosiasi & etika kemitraan",
      keywords: ["jejaring kerja"],
    },
    {
      id: "sosbud",
      label: "Sosial Budaya",
      description: "Keberagaman adat, bahasa daerah & netralitas ASN",
      keywords: ["sosial budaya"],
    },
    {
      id: "tik",
      label: "Adaptasi & Etika TIK",
      description: "SPBE/INA Digital, etika AI, mitigasi phishing/deepfake & keamanan data (674/2026)",
      keywords: ["teknologi informasi", "tik"],
    },
    {
      id: "profesionalisme",
      label: "Profesionalisme",
      description: "Tanggung jawab di bawah tekanan & integritas kerja",
      keywords: ["profesionalisme"],
    },
    {
      id: "antiradikalisme",
      label: "Anti-Radikalisme",
      description: "Pencegahan intoleransi & pelaporan terukur",
      keywords: ["radikalisme", "ekstremis"],
    },
  ],
};

export function matchesDrillTopic(
  subtest: DrillSubtestFilter,
  topicId: string,
  questionTopic: string
): boolean {
  if (!topicId || topicId === "ALL") return true;
  const options = DRILL_TOPICS_BY_SUBTEST[subtest] ?? [];
  const chosen = options.find((opt) => opt.id === topicId);
  if (!chosen || chosen.keywords.length === 0) return true;
  const hay = questionTopic.toLowerCase();
  return chosen.keywords.some((kw) => hay.includes(kw));
}
