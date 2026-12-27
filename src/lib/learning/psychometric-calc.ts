import { siteConfig } from "@/lib/config";
import {
  AGENCY_PRESETS,
  findAgencyPresetById,
  type TargetAgencyPreset,
} from "@/lib/learning/target-agency";
import type { SubtestType } from "@/lib/types/database";

export interface SkbPredictionOutput {
  agency: TargetAgencyPreset;
  probabilityPct: number;
  statusLabel:
    | "Sangat Kuat (Zona Aman)"
    | "Kompetitif (Peluang Bagus)"
    | "Rawan Geser"
    | "Perlu Kejar PG";
  tone: "emerald" | "cyan" | "amber" | "rose";
  passedPg: boolean;
  gapToTarget: number;
  subtestRecipe: Array<{
    subtest: SubtestType;
    current: number;
    recommended: number;
    delta: number;
    passedPg: boolean;
    drillHref: string;
  }>;
}

export interface HiddenDiseaseDiagnosis {
  id: "tkp_four_syndrome" | "fatigue_drop" | "time_trap" | "new_blueprint_gap";
  title: string;
  emoji: string;
  severity: "aman" | "waspada" | "kritis";
  metricLabel: string;
  summary: string;
  fixActionLabel: string;
  fixHref: string;
}

export interface WarriorArchetype {
  id: string;
  title: string;
  emoji: string;
  tagline: string;
  superpower: string;
  kryptonite: string;
  accentHex: string;
}

export interface PsychometricWrappedReport {
  hasExamHistory: boolean;
  analyzedAttemptsCount: number;
  analyzedQuestionsCount: number;
  bestScores: { twk: number; tiu: number; tkp: number; total: number; passedPg: boolean };
  avgScores: { twk: number; tiu: number; tkp: number; total: number };
  archetype: WarriorArchetype;
  diseases: HiddenDiseaseDiagnosis[];
  primaryDisease: HiddenDiseaseDiagnosis;
}

/**
 * Pure client-safe calculator untuk peluang masuk perankingan 3x formasi SKB.
 */
export function calculateSkbPrediction(params: {
  agencyId: string;
  twk: number;
  tiu: number;
  tkp: number;
}): SkbPredictionOutput {
  const agency = findAgencyPresetById(params.agencyId) ?? AGENCY_PRESETS[0];
  const twk = Math.max(0, Math.min(150, Math.round(params.twk)));
  const tiu = Math.max(0, Math.min(175, Math.round(params.tiu)));
  const tkp = Math.max(0, Math.min(225, Math.round(params.tkp)));
  const total = twk + tiu + tkp;

  const pgTwk = siteConfig.skdDefaults.composition.TWK.passingGrade;
  const pgTiu = siteConfig.skdDefaults.composition.TIU.passingGrade;
  const pgTkp = siteConfig.skdDefaults.composition.TKP.passingGrade;
  const passedPg = twk >= pgTwk && tiu >= pgTiu && tkp >= pgTkp;

  const target = agency.targetScore || 420;
  const gapToTarget = Math.max(0, target - total);

  let probabilityPct: number;
  if (!passedPg) {
    const pgRatio =
      (Math.min(twk, pgTwk) / pgTwk +
        Math.min(tiu, pgTiu) / pgTiu +
        Math.min(tkp, pgTkp) / pgTkp) /
      3;
    probabilityPct = Math.max(5, Math.min(26, Math.round(pgRatio * 26)));
  } else {
    const diff = total - target;
    const prob = 1 / (1 + Math.exp(-(diff + 24) / 22));
    probabilityPct = Math.max(28, Math.min(97, Math.round(prob * 100)));
  }

  let statusLabel: SkbPredictionOutput["statusLabel"] = "Perlu Kejar PG";
  let tone: SkbPredictionOutput["tone"] = "rose";
  if (!passedPg) {
    statusLabel = "Perlu Kejar PG";
    tone = "rose";
  } else if (probabilityPct >= 78) {
    statusLabel = "Sangat Kuat (Zona Aman)";
    tone = "emerald";
  } else if (probabilityPct >= 55) {
    statusLabel = "Kompetitif (Peluang Bagus)";
    tone = "cyan";
  } else {
    statusLabel = "Rawan Geser";
    tone = "amber";
  }

  const recTwk = Math.min(135, Math.max(95, Math.round(target * 0.24)));
  const recTiu = Math.min(165, Math.max(120, Math.round(target * 0.31)));
  const recTkp = Math.min(215, Math.max(190, target - recTwk - recTiu));

  const subtestRecipe: SkbPredictionOutput["subtestRecipe"] = [
    {
      subtest: "TWK",
      current: twk,
      recommended: recTwk,
      delta: Math.max(0, recTwk - twk),
      passedPg: twk >= pgTwk,
      drillHref: "/dashboard/drilling?subtest=TWK&count=10",
    },
    {
      subtest: "TIU",
      current: tiu,
      recommended: recTiu,
      delta: Math.max(0, recTiu - tiu),
      passedPg: tiu >= pgTiu,
      drillHref: "/dashboard/drilling?subtest=TIU&count=10",
    },
    {
      subtest: "TKP",
      current: tkp,
      recommended: recTkp,
      delta: Math.max(0, recTkp - tkp),
      passedPg: tkp >= pgTkp,
      drillHref: "/dashboard/drilling?subtest=TKP&count=10",
    },
  ];

  return {
    agency,
    probabilityPct,
    statusLabel,
    tone,
    passedPg,
    gapToTarget,
    subtestRecipe,
  };
}
