import {
  type HiddenDiseaseDiagnosis,
  type PsychometricWrappedReport,
  type WarriorArchetype,
} from "@/lib/learning/psychometric-calc";
import { createServiceRoleClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import type { OptionKey, SubtestType } from "@/lib/types/database";

export {
  calculateSkbPrediction,
  type HiddenDiseaseDiagnosis,
  type PsychometricWrappedReport,
  type SkbPredictionOutput,
  type WarriorArchetype,
} from "@/lib/learning/psychometric-calc";

function classifyArchetype(params: {
  hasExamHistory: boolean;
  twk: number;
  tiu: number;
  tkp: number;
  total: number;
  passedPg: boolean;
  tkpFourCount: number;
  fatigueDeltaPct: number;
}): WarriorArchetype {
  if (!params.hasExamHistory) {
    return {
      id: "calon_penantang",
      title: "Sang Calon Penantang",
      emoji: "🚀",
      tagline: "Belum tercatat riwayat tryout — saatnya cetak skor diagnosa pertamamu!",
      superpower: "Semangat baru & siap menyerap strategi 674/2026 dari nol",
      kryptonite: "Menunda memulai tryout pertama terlalu lama",
      accentHex: "#00D2FF",
    };
  }
  if (params.passedPg && params.total >= 440) {
    return {
      id: "calon_jawara",
      title: "Calon Jawara NIP 450+",
      emoji: "🦅",
      tagline: "Akurasi tinggi & mental baja — tinggal jaga konsistensi di soal jebakan VIP!",
      superpower: "Stabilitas lintas 3 subtes di atas batas aman 3× formasi",
      kryptonite: "Terlalu cepat percaya diri di soal TKP poin 5 vs 4 yang super tipis",
      accentHex: "#34D399",
    };
  }
  const twkRatio = params.twk / 150;
  const tiuRatio = params.tiu / 175;
  const tkpRatio = params.tkp / 225;

  if (tiuRatio >= twkRatio && tiuRatio >= tkpRatio) {
    return {
      id: "arsitek_logika",
      title: "Arsitek Logika TIU",
      emoji: "🧠",
      tagline: "Otak analitis & hitung cepatmu tajem banget — senjata utama panen skor!",
      superpower: "Cepat membaca pola deret, silogisme & numerik bertingkat",
      kryptonite:
        params.tkpFourCount >= 12
          ? "Sering kehilangan poin diam-diam di TKP Poin-4"
          : "Jebakan hafalan pasal & EYD V di TWK",
      accentHex: "#A78BFA",
    };
  }
  if (tkpRatio >= twkRatio && tkpRatio >= tiuRatio) {
    return {
      id: "diplomat_berakhlak",
      title: "Diplomat ASN BerAKHLAK",
      emoji: "🤝",
      tagline: "Insting pelayanan publik & empati sosialmu sangat kuat!",
      superpower: "Cepat menangkap nilai BerAKHLAK dan etika birokrasi",
      kryptonite:
        params.fatigueDeltaPct >= 15
          ? "Stamina fokus menurun menjelang 30 soal terakhir"
          : "Soal hitungan bertingkat & penalaran analitis TIU yang menyita waktu",
      accentHex: "#34D399",
    };
  }
  return {
    id: "penjaga_konstitusi",
    title: "Penjaga Konstitusi TWK",
    emoji: "🏛️",
    tagline: "Wawasan kebangsaan & naluri konstitusimu jadi pondasi paling kokoh!",
    superpower: "Tajam di Pilar Negara, Pancasila praksis & integritas ASN",
    kryptonite: "Kecepatan eksekusi soal TIU & membedakan TKP poin 5 vs 4",
    accentHex: "#38BDF8",
  };
}

/**
 * Menganalisis seluruh riwayat ujian nyata user di Supabase menjadi Rapor Psikometrik 4 Penyakit Ujian.
 */
export async function buildUserPsychometricReport(
  userId: string
): Promise<PsychometricWrappedReport> {
  const emptyDiseases: HiddenDiseaseDiagnosis[] = [
    {
      id: "tkp_four_syndrome",
      title: "Sindrom Poin-4 TKP",
      emoji: "🎭",
      severity: "waspada",
      metricLabel: "Belum diukur",
      summary:
        "Selesaikan minimal 1 paket Tryout agar sistem mendeteksi berapa poin yang diam-diam hilang karena sering mendarat di poin 4.",
      fixActionLabel: "Coba Tes 10 Menit",
      fixHref: "/dashboard/diagnostik",
    },
    {
      id: "fatigue_drop",
      title: "Fatigue Drop (30 Soal Terakhir)",
      emoji: "🔋",
      severity: "waspada",
      metricLabel: "Belum diukur",
      summary:
        "Mengukur penurunan akurasi saat otak mulai lelah di 25 menit terakhir ujian CAT 110 soal.",
      fixActionLabel: "Mulai HOTS #01 Gratis",
      fixHref: "/tryout/tryout-skd-super-hots-2027-paket-01",
    },
    {
      id: "time_trap",
      title: "Jebakan Waktu (>75 Detik & Salah)",
      emoji: "⏱️",
      severity: "waspada",
      metricLabel: "Belum diukur",
      summary:
        "Mendeteksi soal-soal sulit yang menyedot waktumu terlalu lama tetapi tetap berakhir salah.",
      fixActionLabel: "Latih Kecepatan TIU",
      fixHref: "/dashboard/tiu-gym",
    },
    {
      id: "new_blueprint_gap",
      title: "Celah Kisi-Kisi Baru 674/2026",
      emoji: "🧩",
      severity: "waspada",
      metricLabel: "Belum diukur",
      summary:
        "Memetakan penguasaanmu pada topik baru KepmenPANRB 674/2026: Penalaran Induktif, 3 Data P-Q-R, Matriks 3×3 & TKP AI.",
      fixActionLabel: "Drilling Topik 674/2026",
      fixHref: "/dashboard/drilling?subtest=TIU&count=10",
    },
  ];

  if (!isSupabaseServerConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      hasExamHistory: false,
      analyzedAttemptsCount: 0,
      analyzedQuestionsCount: 0,
      bestScores: { twk: 90, tiu: 110, tkp: 185, total: 385, passedPg: true },
      avgScores: { twk: 90, tiu: 110, tkp: 185, total: 385 },
      archetype: classifyArchetype({
        hasExamHistory: false,
        twk: 90,
        tiu: 110,
        tkp: 185,
        total: 385,
        passedPg: true,
        tkpFourCount: 0,
        fatigueDeltaPct: 0,
      }),
      diseases: emptyDiseases,
      primaryDisease: emptyDiseases[0],
    };
  }

  const supabase = createServiceRoleClient();
  const { data: attempts } = await supabase
    .from("exam_attempts")
    .select(
      "id, package_id, score_twk, score_tiu, score_tkp, total_score, passed_pg, draft_answers, submitted_at"
    )
    .eq("user_id", userId)
    .eq("status", "submitted")
    .order("submitted_at", { ascending: false })
    .limit(5);

  if (!attempts || attempts.length === 0) {
    return {
      hasExamHistory: false,
      analyzedAttemptsCount: 0,
      analyzedQuestionsCount: 0,
      bestScores: { twk: 90, tiu: 110, tkp: 185, total: 385, passedPg: true },
      avgScores: { twk: 90, tiu: 110, tkp: 185, total: 385 },
      archetype: classifyArchetype({
        hasExamHistory: false,
        twk: 90,
        tiu: 110,
        tkp: 185,
        total: 385,
        passedPg: true,
        tkpFourCount: 0,
        fatigueDeltaPct: 0,
      }),
      diseases: emptyDiseases,
      primaryDisease: emptyDiseases[0],
    };
  }

  const bestAttempt = [...attempts].sort(
    (a, b) => Number(b.total_score ?? 0) - Number(a.total_score ?? 0)
  )[0];
  const latestAttempt = attempts[0];

  const avgTwk = Math.round(
    attempts.reduce((s, a) => s + Number(a.score_twk ?? 0), 0) / attempts.length
  );
  const avgTiu = Math.round(
    attempts.reduce((s, a) => s + Number(a.score_tiu ?? 0), 0) / attempts.length
  );
  const avgTkp = Math.round(
    attempts.reduce((s, a) => s + Number(a.score_tkp ?? 0), 0) / attempts.length
  );

  // Analisis detail per soal dari tryout terakhir user (tercepat & akurat!)
  const { data: qRows } = await supabase
    .from("questions")
    .select("id, order_number, subtest, topic, answer_key")
    .eq("package_id", latestAttempt.package_id)
    .order("order_number", { ascending: true });

  const drafts = (latestAttempt.draft_answers ?? {}) as Record<
    string,
    { selectedKey?: OptionKey | null; timeSpentSec?: number }
  >;

  let tkpFourCount = 0;
  let tkpTotalCount = 0;
  let earlyEarned = 0;
  let earlyMax = 0;
  let lateEarned = 0;
  let lateMax = 0;
  let timeTrapCount = 0;
  let timeTrapSecTotal = 0;
  const subStats: Record<SubtestType, { earned: number; max: number }> = {
    TWK: { earned: 0, max: 0 },
    TIU: { earned: 0, max: 0 },
    TKP: { earned: 0, max: 0 },
  };

  for (const q of qRows ?? []) {
    const sub = q.subtest as SubtestType;
    const ak = (q.answer_key ?? {}) as Record<OptionKey, number>;
    const entry = drafts[String(q.id)];
    const picked = entry?.selectedKey ?? null;
    const pts = picked ? Number(ak[picked] ?? 0) : 0;
    const sec = Number(entry?.timeSpentSec ?? 0);
    const ord = Number(q.order_number ?? 1);

    if (subStats[sub]) {
      subStats[sub].earned += pts;
      subStats[sub].max += 5;
    }

    if (sub === "TKP") {
      tkpTotalCount++;
      if (pts === 4) tkpFourCount++;
    }

    if (ord <= 40) {
      earlyEarned += pts;
      earlyMax += 5;
    } else if (ord >= 81) {
      lateEarned += pts;
      lateMax += 5;
    }

    const isMissed = sub === "TKP" ? pts <= 3 : pts < 5;
    if (sec >= 75 && isMissed) {
      timeTrapCount++;
      timeTrapSecTotal += sec;
    }
  }

  const earlyAcc = earlyMax > 0 ? Math.round((earlyEarned / earlyMax) * 100) : 70;
  const lateAcc = lateMax > 0 ? Math.round((lateEarned / lateMax) * 100) : 70;
  const fatigueDeltaPct = Math.max(0, earlyAcc - lateAcc);

  // Cari subtes terlemah
  const weakestSub = (["TWK", "TIU", "TKP"] as SubtestType[])
    .map((s) => ({
      s,
      pct: subStats[s].max > 0 ? Math.round((subStats[s].earned / subStats[s].max) * 100) : 0,
    }))
    .sort((a, b) => a.pct - b.pct)[0];

  const diseases: HiddenDiseaseDiagnosis[] = [
    {
      id: "tkp_four_syndrome",
      title: "Sindrom Poin-4 TKP",
      emoji: "🎭",
      severity: tkpFourCount >= 18 ? "kritis" : tkpFourCount >= 10 ? "waspada" : "aman",
      metricLabel: `${tkpFourCount}/${tkpTotalCount || 45} soal di poin 4 (-${tkpFourCount} poin hilang)`,
      summary:
        tkpFourCount >= 10
          ? `Kamu diam-diam kehilangan ${tkpFourCount} poin di TKP karena memilih opsi "terdengar baik" (poin 4) padahal ada opsi lebih solutif (poin 5).`
          : `Bagus! Ketajamanmu membedakan TKP poin 5 vs 4 sudah cukup baik (hanya ${tkpFourCount} soal di poin 4).`,
      fixActionLabel: "Drilling TKP Poin 5 vs 4",
      fixHref: "/dashboard/drilling?subtest=TKP&count=15",
    },
    {
      id: "fatigue_drop",
      title: "Fatigue Drop (30 Soal Terakhir)",
      emoji: "🔋",
      severity: fatigueDeltaPct >= 18 ? "kritis" : fatigueDeltaPct >= 9 ? "waspada" : "aman",
      metricLabel: `Awal ${earlyAcc}% → Akhir ${lateAcc}% (turun ${fatigueDeltaPct}%)`,
      summary:
        fatigueDeltaPct >= 9
          ? `Akurasimu turun ${fatigueDeltaPct}% di nomor 81–110! Latih stamina fokus lewat Mode Survival & Tryout 100 menit penuh.`
          : `Stamina otakmu stabil dari soal awal (${earlyAcc}%) sampai garis finis (${lateAcc}%)!`,
      fixActionLabel: "Latih Stamina di Mode Survival",
      fixHref: "/dashboard/survival",
    },
    {
      id: "time_trap",
      title: "Jebakan Waktu (>75 Detik & Salah)",
      emoji: "⏱️",
      severity: timeTrapCount >= 6 ? "kritis" : timeTrapCount >= 3 ? "waspada" : "aman",
      metricLabel:
        timeTrapCount > 0
          ? `${timeTrapCount} soal boros (${Math.round(timeTrapSecTotal / 60)} menit terbuang)`
          : "0 soal jebakan waktu terdeteksi",
      summary:
        timeTrapCount >= 3
          ? `Ada ${timeTrapCount} soal yang menyedot waktu >75 detik namun tetap salah. Terapkan aturan 50 detik: ragu → tandai → lompat dulu!`
          : `Disiplin waktumu sudah rapi! Pertahankan target rata-rata ≤ 54 detik/soal.`,
      fixActionLabel: "Asah Kecepatan di Gym TIU",
      fixHref: "/dashboard/tiu-gym",
    },
    {
      id: "new_blueprint_gap",
      title: "Celah Subtes & Kisi-Kisi 674/2026",
      emoji: "🧩",
      severity: weakestSub.pct < 55 ? "kritis" : weakestSub.pct < 72 ? "waspada" : "aman",
      metricLabel: `Terlemah: ${weakestSub.s} (${weakestSub.pct}% akurasi)`,
      summary: `Subtes ${weakestSub.s} masih jadi penghambat terbesar menuju Zona Aman 420. Fokus perbaiki lewat Drilling topik & 33 Paket VIP 674/2026.`,
      fixActionLabel: `Drilling ${weakestSub.s} Sekarang`,
      fixHref: `/dashboard/drilling?subtest=${weakestSub.s}&count=10`,
    },
  ];

  // Pilih penyakit paling mendesak untuk ditampilkan di Kartu Wrapped
  const severityScore = { kritis: 3, waspada: 2, aman: 1 };
  const primaryDisease = [...diseases].sort(
    (a, b) => severityScore[b.severity] - severityScore[a.severity]
  )[0];

  const bestScores = {
    twk: Number(bestAttempt.score_twk ?? 0),
    tiu: Number(bestAttempt.score_tiu ?? 0),
    tkp: Number(bestAttempt.score_tkp ?? 0),
    total: Number(bestAttempt.total_score ?? 0),
    passedPg: Boolean(bestAttempt.passed_pg),
  };

  return {
    hasExamHistory: true,
    analyzedAttemptsCount: attempts.length,
    analyzedQuestionsCount: (qRows ?? []).length,
    bestScores,
    avgScores: {
      twk: avgTwk,
      tiu: avgTiu,
      tkp: avgTkp,
      total: avgTwk + avgTiu + avgTkp,
    },
    archetype: classifyArchetype({
      hasExamHistory: true,
      twk: bestScores.twk,
      tiu: bestScores.tiu,
      tkp: bestScores.tkp,
      total: bestScores.total,
      passedPg: bestScores.passedPg,
      tkpFourCount,
      fatigueDeltaPct,
    }),
    diseases,
    primaryDisease,
  };
}
