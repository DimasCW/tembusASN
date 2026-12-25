export interface TargetAgencyPreset {
  id: string;
  name: string;
  targetScore: number;
  note: string;
}

export const AGENCY_PRESETS: readonly TargetAgencyPreset[] = [
  {
    id: "kemenkeu",
    name: "Kementerian Keuangan / BPK / OJK",
    targetScore: 455,
    note: "Persaingan super ketat — butuh TIU & TKP sangat tinggi",
  },
  {
    id: "kementerian_pusat",
    name: "Kementerian & Lembaga Pusat",
    targetScore: 430,
    note: "Estimasi aman perangkingan 3× formasi pusat",
  },
  {
    id: "kejaksaan_kumham",
    name: "Kejaksaan / Kemenkumham / Imigrasi",
    targetScore: 415,
    note: "Target aman lintas formasi SLTA & S1",
  },
  {
    id: "pemda",
    name: "Pemprov / Pemkab / Pemkot (Pemda)",
    targetScore: 395,
    note: "Target kompetitif instansi pemerintah daerah",
  },
  {
    id: "teknis_nakes",
    name: "Formasi Teknis / Kesehatan / Pendidikan",
    targetScore: 385,
    note: "Zona nyaman di atas PG minimal 311",
  },
];

export interface SavedTargetAgency {
  presetId: string;
  name: string;
  targetScore: number;
}

const STORAGE_KEY = "tembusasn_target_agency_v1";

export const DEFAULT_TARGET_AGENCY: SavedTargetAgency = {
  presetId: "kementerian_pusat",
  name: "Kementerian & Lembaga Pusat",
  targetScore: 430,
};

export function loadTargetAgency(): SavedTargetAgency {
  if (typeof window === "undefined") return DEFAULT_TARGET_AGENCY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TARGET_AGENCY;
    const parsed = JSON.parse(raw) as SavedTargetAgency;
    if (parsed && typeof parsed.targetScore === "number" && parsed.name) {
      return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_TARGET_AGENCY;
}

export function saveTargetAgency(target: SavedTargetAgency): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(target));
    window.dispatchEvent(new Event("tembusasn-target-agency-updated"));
  } catch {
    // ignore
  }
}
