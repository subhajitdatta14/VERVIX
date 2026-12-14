import type { GameMode, StoredStats, ThemeMode } from '../types/game';

const THEME_KEY = 'vervix_theme';
const SOUND_KEY = 'vervix_sound';
const STATS_KEY = 'vervix_stats';

const DEFAULT_STATS: StoredStats = {
  'word-quest': { played: 0, won: 0, bestScore: 0 },
  'word-hunter': { played: 0, won: 0, bestScore: 0 },
  'word-shuffle': { played: 0, won: 0, bestScore: 0 },
};

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage access errors
  }
}

export function loadSoundEnabled(): boolean {
  try {
    const saved = localStorage.getItem(SOUND_KEY);
    if (saved === 'false') return false;
    if (saved === 'true') return true;
  } catch {
    // Ignore storage access errors
  }
  return true;
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, String(enabled));
  } catch {
    // Ignore storage access errors
  }
}

export function loadStats(): StoredStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return cloneDefaultStats();
    const parsed = JSON.parse(raw) as Partial<StoredStats>;
    return {
      'word-quest': sanitizeModeStats(parsed['word-quest']),
      'word-hunter': sanitizeModeStats(parsed['word-hunter']),
      'word-shuffle': sanitizeModeStats(parsed['word-shuffle']),
    };
  } catch {
    return cloneDefaultStats();
  }
}

export function recordGameOutcome(
  game: GameMode,
  won: boolean,
  score: number
): { stats: StoredStats; isNewBest: boolean } {
  const current = loadStats();
  const modeStats = current[game];
  const isNewBest = score > 0 && score > modeStats.bestScore;

  const updated: StoredStats = {
    ...current,
    [game]: {
      played: modeStats.played + 1,
      won: modeStats.won + (won ? 1 : 0),
      bestScore: Math.max(modeStats.bestScore, score),
    },
  };

  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage access errors
  }

  return { stats: updated, isNewBest };
}

export function clearStats(): StoredStats {
  const fresh = cloneDefaultStats();
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(fresh));
  } catch {
    // Ignore storage access errors
  }
  return fresh;
}

function cloneDefaultStats(): StoredStats {
  return {
    'word-quest': { ...DEFAULT_STATS['word-quest'] },
    'word-hunter': { ...DEFAULT_STATS['word-hunter'] },
    'word-shuffle': { ...DEFAULT_STATS['word-shuffle'] },
  };
}

function sanitizeModeStats(
  data?: Partial<StoredStats['word-quest']>
): StoredStats['word-quest'] {
  return {
    played: typeof data?.played === 'number' && data.played >= 0 ? data.played : 0,
    won: typeof data?.won === 'number' && data.won >= 0 ? data.won : 0,
    bestScore: typeof data?.bestScore === 'number' && data.bestScore >= 0 ? data.bestScore : 0,
  };
}
