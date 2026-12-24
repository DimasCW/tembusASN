import type { SubtestType } from "@/lib/types/database";

export interface SavedNoteItem {
  questionId: string;
  subtest: SubtestType;
  topic: string;
  questionPreview: string;
  bestKey: string;
  note: string;
  updatedAt: string;
}

export interface DailyProgressState {
  dateWib: string;
  solvedToday: number;
  dailyGoal: number;
  streakDays: number;
  lastGoalMetDate: string | null;
}

const NOTES_STORAGE_KEY = "tembusasn_saved_notes_v1";
const DAILY_STORAGE_KEY = "tembusasn_daily_goal_v1";

export function getTodayWibKey(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function loadSavedNotes(): Record<string, SavedNoteItem> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SavedNoteItem>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function upsertSavedNote(item: SavedNoteItem): Record<string, SavedNoteItem> {
  const map = loadSavedNotes();
  map[item.questionId] = item;
  try {
    window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
  return map;
}

export function removeSavedNote(questionId: string): Record<string, SavedNoteItem> {
  const map = loadSavedNotes();
  delete map[questionId];
  try {
    window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
  return map;
}

export function loadDailyProgress(serverStreak = 0): DailyProgressState {
  const today = getTodayWibKey();
  const fallback: DailyProgressState = {
    dateWib: today,
    solvedToday: 0,
    dailyGoal: 10,
    streakDays: serverStreak,
    lastGoalMetDate: null,
  };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as DailyProgressState;
    if (parsed.dateWib !== today) {
      return {
        ...parsed,
        dateWib: today,
        solvedToday: 0,
        streakDays: Math.max(serverStreak, parsed.streakDays ?? 0),
      };
    }
    return {
      ...parsed,
      streakDays: Math.max(serverStreak, parsed.streakDays ?? 0),
    };
  } catch {
    return fallback;
  }
}

export function recordDailyPracticeIncrement(amount = 1): DailyProgressState {
  const today = getTodayWibKey();
  const cur = loadDailyProgress(0);
  const nextSolved = cur.solvedToday + Math.max(1, amount);
  let nextStreak = cur.streakDays;
  let lastGoalMetDate = cur.lastGoalMetDate;

  if (nextSolved >= cur.dailyGoal && lastGoalMetDate !== today) {
    const prevMs = lastGoalMetDate ? Date.parse(`${lastGoalMetDate}T00:00:00+07:00`) : 0;
    const todayMs = Date.parse(`${today}T00:00:00+07:00`);
    const diffDays = prevMs ? Math.round((todayMs - prevMs) / 86_400_000) : 99;
    nextStreak = diffDays === 1 ? nextStreak + 1 : Math.max(1, nextStreak);
    lastGoalMetDate = today;
  }

  const next: DailyProgressState = {
    dateWib: today,
    solvedToday: nextSolved,
    dailyGoal: cur.dailyGoal || 10,
    streakDays: Math.max(1, nextStreak),
    lastGoalMetDate,
  };

  try {
    window.localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}
