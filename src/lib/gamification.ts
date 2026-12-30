/**
 * Lightweight local gamification state (XP, daily goal, streak days, level).
 * Stored locally in browser localStorage (no account or server required).
 */

const GAMIFICATION_KEY = 'korabase_gamification_v1';

export interface GamificationState {
  xp: number;
  dailyXp: number;
  dailyGoal: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  quickChallengesSolved: number;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function loadGamificationState(completedLessonsCount = 0): GamificationState {
  const today = getTodayIso();
  const baseXp = completedLessonsCount * 50;
  const fallback: GamificationState = {
    xp: baseXp,
    dailyXp: 0,
    dailyGoal: 100,
    streakDays: completedLessonsCount > 0 ? 1 : 0,
    lastActiveDate: completedLessonsCount > 0 ? today : '',
    quickChallengesSolved: 0,
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(GAMIFICATION_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<GamificationState>;
    const lastDate = typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : '';
    const isToday = lastDate === today;
    const isYesterday = lastDate === getYesterdayIso();

    const streakDays = isToday || isYesterday ? Number(parsed.streakDays || 0) : 0;
    const dailyXp = isToday ? Number(parsed.dailyXp || 0) : 0;
    const xp = Math.max(baseXp, Number(parsed.xp || 0));

    return {
      xp,
      dailyXp,
      dailyGoal: Number(parsed.dailyGoal || 100),
      streakDays,
      lastActiveDate: lastDate,
      quickChallengesSolved: Number(parsed.quickChallengesSolved || 0),
    };
  } catch {
    return fallback;
  }
}

export function saveGamificationState(state: GamificationState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GAMIFICATION_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent('korabase-gamification-updated', { detail: state }));
  } catch {
    // ignore storage quota errors
  }
}

export function awardXp(amount: number, opts?: { isQuickChallenge?: boolean }): GamificationState {
  const current = loadGamificationState();
  const today = getTodayIso();
  const yesterday = getYesterdayIso();

  let nextStreak = current.streakDays;
  if (current.lastActiveDate !== today) {
    if (current.lastActiveDate === yesterday) {
      nextStreak = Math.max(1, current.streakDays + 1);
    } else {
      nextStreak = 1;
    }
  } else if (nextStreak === 0) {
    nextStreak = 1;
  }

  const next: GamificationState = {
    xp: current.xp + amount,
    dailyXp: (current.lastActiveDate === today ? current.dailyXp : 0) + amount,
    dailyGoal: current.dailyGoal || 100,
    streakDays: nextStreak,
    lastActiveDate: today,
    quickChallengesSolved:
      current.quickChallengesSolved + (opts?.isQuickChallenge ? 1 : 0),
  };

  saveGamificationState(next);
  return next;
}

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  pct: number;
} {
  const levels = [
    { min: 0, title: 'Explorador' },
    { min: 150, title: 'Aprendiz Dev' },
    { min: 400, title: 'Constructor' },
    { min: 800, title: 'Desarrollador' },
    { min: 1400, title: 'Full-Stack' },
    { min: 2200, title: 'Arquitecto' },
    { min: 3500, title: 'Staff Engineer' },
  ];

  let idx = 0;
  for (let i = 0; i < levels.length; i++) {
    if (xp >= levels[i].min) idx = i;
  }
  const currentMin = levels[idx].min;
  const nextMin = levels[idx + 1]?.min ?? currentMin + 1500;
  const span = Math.max(1, nextMin - currentMin);
  const pct = Math.min(100, Math.round(((xp - currentMin) / span) * 100));

  return {
    level: idx + 1,
    title: levels[idx].title,
    currentLevelXp: xp - currentMin,
    nextLevelXp: span,
    pct,
  };
}
