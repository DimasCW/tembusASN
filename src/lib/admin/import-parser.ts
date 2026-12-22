import type { FullQuestion, OptionKey, SubtestType } from "@/lib/types/database";

export interface ParsedImportResult {
  questions: Omit<FullQuestion, "id" | "order_number">[];
  errors: string[];
}

const VALID_SUBTESTS: SubtestType[] = ["TWK", "TIU", "TKP"];
const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D", "E"];

/** Parser CSV RFC-4180 yang mendukung tanda kutip, koma di dalam teks, dan baris baru */
function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  const text = csvText.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\n") {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) {
        rows.push(row);
      }
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((v) => v.length > 0)) {
    rows.push(row);
  }
  return rows;
}

function buildAnswerKeyFromInputs(params: {
  subtest: SubtestType;
  correctOption?: string;
  points?: Partial<Record<OptionKey, number>>;
  rowLabel: string;
}): { answerKey: Record<OptionKey, number> | null; error?: string } {
  const { subtest, correctOption, points, rowLabel } = params;

  if (subtest === "TKP") {
    const map: Record<OptionKey, number> = { A: 0, B: 0, C: 0, D: 0, E: 0 };
    for (const k of OPTION_KEYS) {
      const val = Number(points?.[k]);
      if (!Number.isFinite(val) || val < 1 || val > 5) {
        return {
          answerKey: null,
          error: `${rowLabel}: Soal TKP wajib memiliki bobot poin 1–5 untuk opsi A–E (cek points_${k.toLowerCase()}).`,
        };
      }
      map[k] = Math.round(val);
    }
    return { answerKey: map };
  }

  // TWK / TIU: mendukung correct_option ("A"-"E") ATAU points_a..points_e
  const normalizedKey = (correctOption ?? "").trim().toUpperCase() as OptionKey;
  if (OPTION_KEYS.includes(normalizedKey)) {
    const map: Record<OptionKey, number> = { A: 0, B: 0, C: 0, D: 0, E: 0 };
    map[normalizedKey] = 5;
    return { answerKey: map };
  }

  if (points) {
    const map: Record<OptionKey, number> = { A: 0, B: 0, C: 0, D: 0, E: 0 };
    let hasPositive = false;
    for (const k of OPTION_KEYS) {
      const v = Number(points[k] ?? 0);
      map[k] = Number.isFinite(v) ? v : 0;
      if (map[k] > 0) hasPositive = true;
    }
    if (hasPositive) return { answerKey: map };
  }

  return {
    answerKey: null,
    error: `${rowLabel}: Soal ${subtest} wajib mengisi correct_option (A–E) atau answer_key.`,
  };
}

export function parseQuestionsFromCsv(csvText: string): ParsedImportResult {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    return {
      questions: [],
      errors: ["File CSV minimal harus memiliki 1 baris header dan 1 baris data soal."],
    };
  }

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  const idx = (name: string) => headers.indexOf(name);

  const requiredCols = [
    "subtest",
    "topic",
    "question_text",
    "opt_a",
    "opt_b",
    "opt_c",
    "opt_d",
    "opt_e",
    "explanation",
  ];
  const missing = requiredCols.filter((col) => idx(col) === -1);
  if (missing.length > 0) {
    return {
      questions: [],
      errors: [`Kolom wajib CSV belum lengkap: ${missing.join(", ")}`],
    };
  }

  const questions: Omit<FullQuestion, "id" | "order_number">[] = [];
  const errors: string[] = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const rowLabel = `Baris ${i + 1}`;
    const get = (name: string) => {
      const pos = idx(name);
      return pos === -1 ? "" : (row[pos] ?? "").trim();
    };

    const subtest = get("subtest").toUpperCase() as SubtestType;
    if (!VALID_SUBTESTS.includes(subtest)) {
      errors.push(`${rowLabel}: subtest harus TWK, TIU, atau TKP.`);
      continue;
    }

    const topic = get("topic");
    const questionText = get("question_text");
    const explanation = get("explanation");
    const imageUrl = get("image_url") || null;

    if (!topic || !questionText || !explanation) {
      errors.push(`${rowLabel}: topic, question_text, dan explanation tidak boleh kosong.`);
      continue;
    }

    const options = OPTION_KEYS.map((k) => ({
      key: k,
      text: get(`opt_${k.toLowerCase()}`),
    }));

    if (options.some((o) => !o.text)) {
      errors.push(`${rowLabel}: seluruh pilihan opt_a sampai opt_e wajib diisi.`);
      continue;
    }

    const points: Partial<Record<OptionKey, number>> = {};
    for (const k of OPTION_KEYS) {
      const rawPt = get(`points_${k.toLowerCase()}`);
      if (rawPt !== "") points[k] = Number(rawPt);
    }

    const { answerKey, error } = buildAnswerKeyFromInputs({
      subtest,
      correctOption: get("correct_option"),
      points,
      rowLabel,
    });

    if (!answerKey || error) {
      errors.push(error ?? `${rowLabel}: kunci jawaban tidak valid.`);
      continue;
    }

    questions.push({
      subtest,
      topic,
      question_text: questionText,
      image_url: imageUrl,
      options,
      answer_key: answerKey,
      explanation,
    });
  }

  return { questions, errors };
}

interface RawJsonQuestion {
  subtest?: string;
  topic?: string;
  question_text?: string;
  image_url?: string | null;
  options?: Array<{ key?: string; text?: string }>;
  opt_a?: string;
  opt_b?: string;
  opt_c?: string;
  opt_d?: string;
  opt_e?: string;
  correct_option?: string;
  answer_key?: Partial<Record<OptionKey, number>>;
  explanation?: string;
}

export function parseQuestionsFromJson(jsonText: string): ParsedImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { questions: [], errors: ["Format JSON tidak valid. Periksa tanda koma dan kurung."] };
  }

  const list = Array.isArray(parsed)
    ? (parsed as RawJsonQuestion[])
    : typeof parsed === "object" &&
        parsed !== null &&
        Array.isArray((parsed as { questions?: unknown }).questions)
      ? ((parsed as { questions: RawJsonQuestion[] }).questions)
      : null;

  if (!list || list.length === 0) {
    return {
      questions: [],
      errors: ["JSON harus berupa array soal ([...]) atau objek { questions: [...] }."],
    };
  }

  const questions: Omit<FullQuestion, "id" | "order_number">[] = [];
  const errors: string[] = [];

  list.forEach((item, index) => {
    const rowLabel = `Soal #${index + 1}`;
    const subtest = (item.subtest ?? "").toUpperCase() as SubtestType;
    if (!VALID_SUBTESTS.includes(subtest)) {
      errors.push(`${rowLabel}: subtest harus TWK, TIU, atau TKP.`);
      return;
    }

    const topic = (item.topic ?? "").trim();
    const questionText = (item.question_text ?? "").trim();
    const explanation = (item.explanation ?? "").trim();

    if (!topic || !questionText || !explanation) {
      errors.push(`${rowLabel}: topic, question_text, dan explanation wajib diisi.`);
      return;
    }

    const options =
      Array.isArray(item.options) && item.options.length === 5
        ? OPTION_KEYS.map((k, optIdx) => ({
            key: k,
            text: (item.options?.[optIdx]?.text ?? "").trim(),
          }))
        : OPTION_KEYS.map((k) => ({
            key: k,
            text: (
              (item as Record<string, string | undefined>)[`opt_${k.toLowerCase()}`] ?? ""
            ).trim(),
          }));

    if (options.some((o) => !o.text)) {
      errors.push(`${rowLabel}: 5 pilihan jawaban A–E wajib lengkap.`);
      return;
    }

    const { answerKey, error } = buildAnswerKeyFromInputs({
      subtest,
      correctOption: item.correct_option,
      points: item.answer_key,
      rowLabel,
    });

    if (!answerKey || error) {
      errors.push(error ?? `${rowLabel}: kunci jawaban tidak valid.`);
      return;
    }

    questions.push({
      subtest,
      topic,
      question_text: questionText,
      image_url: item.image_url ?? null,
      options,
      answer_key: answerKey,
      explanation,
    });
  });

  return { questions, errors };
}

export const CSV_TEMPLATE_SAMPLE = [
  "subtest,topic,question_text,image_url,opt_a,opt_b,opt_c,opt_d,opt_e,correct_option,points_a,points_b,points_c,points_d,points_e,explanation",
  'TWK,"Pilar Negara","Kedudukan Pancasila sebagai sumber dari segala sumber hukum negara ditegaskan dalam...",,"UU No. 12 Tahun 2011","Perpres No. 1 Tahun 2020","PP No. 5 Tahun 2019","Permendagri No. 2 Tahun 2018","Tap MPRS No. I Tahun 1960",A,,,,,,"Pasal 2 UU No. 12 Tahun 2011 menyatakan bahwa Pancasila merupakan sumber segala sumber hukum negara."',
  'TIU,"Numerik • Deret","Lanjutkan pola deret: 3, 6, 12, 24, ...",,"36","42","48","54","60",C,,,,,,"Setiap suku dikalikan 2: 24 × 2 = 48."',
  'TKP,"Pelayanan Publik","Saat sistem antrean mengalami gangguan teknis selama 10 menit, sikap Anda adalah...",,"Menutup loket sampai besok","Membiarkan warga menunggu tanpa penjelasan","Menyampaikan permohonan maaf dengan tenang, memberi estimasi waktu, dan mencatat antrean manual sementara","Meminta warga pulang","Menyalahkan tim IT di depan warga",,2,1,5,3,4,"Opsi C (5 poin) menunjukkan komunikasi empatik, tanggung jawab, dan solusi cepat agar layanan tetap berjalan."',
].join("\n");

export const JSON_TEMPLATE_SAMPLE = JSON.stringify(
  [
    {
      subtest: "TWK",
      topic: "Pilar Negara",
      question_text:
        "Kedudukan Pancasila sebagai sumber dari segala sumber hukum negara ditegaskan dalam...",
      image_url: null,
      options: [
        { key: "A", text: "UU No. 12 Tahun 2011" },
        { key: "B", text: "Perpres No. 1 Tahun 2020" },
        { key: "C", text: "PP No. 5 Tahun 2019" },
        { key: "D", text: "Permendagri No. 2 Tahun 2018" },
        { key: "E", text: "Tap MPRS No. I Tahun 1960" },
      ],
      correct_option: "A",
      explanation:
        "Pasal 2 UU No. 12 Tahun 2011 menegaskan Pancasila merupakan sumber segala sumber hukum negara.",
    },
    {
      subtest: "TKP",
      topic: "Pelayanan Publik",
      question_text:
        "Saat sistem antrean mengalami gangguan teknis selama 10 menit, sikap Anda adalah...",
      image_url: null,
      options: [
        { key: "A", text: "Menutup loket sampai besok" },
        { key: "B", text: "Membiarkan warga menunggu tanpa penjelasan" },
        {
          key: "C",
          text: "Menyampaikan permohonan maaf dengan tenang, memberi estimasi waktu, dan mencatat antrean manual sementara",
        },
        { key: "D", text: "Meminta warga pulang" },
        { key: "E", text: "Menyalahkan tim IT di depan warga" },
      ],
      answer_key: { A: 2, B: 1, C: 5, D: 3, E: 4 },
      explanation:
        "Opsi C bernilai 5 poin karena mengutamakan empati, transparansi, dan solusi layanan tanpa menyalahkan pihak lain.",
    },
  ],
  null,
  2
);
