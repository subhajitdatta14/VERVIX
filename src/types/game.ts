export type GameMode = 'word-quest' | 'word-hunter' | 'word-shuffle';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type AppScreen = 'home' | 'difficulty' | 'playing' | 'result';

export type ThemeMode = 'light' | 'dark';

export type ResultStatus = 'won' | 'completed' | 'failed';

export interface GameResult {
  game: GameMode;
  difficulty: Difficulty;
  status: ResultStatus;
  score: number;
  correctAnswer?: string;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  secondaryMetricLabel?: string;
  secondaryMetricValue?: string;
  isNewBest?: boolean;
}

export interface GameModeStats {
  played: number;
  won: number;
  bestScore: number;
}

export interface StoredStats {
  'word-quest': GameModeStats;
  'word-hunter': GameModeStats;
  'word-shuffle': GameModeStats;
}

export interface GameMeta {
  id: GameMode;
  title: string;
  description: string;
}

export const GAME_MODES: GameMeta[] = [
  {
    id: 'word-quest',
    title: 'Word Quest',
    description: 'Guess the hidden word.',
  },
  {
    id: 'word-hunter',
    title: 'Word Hunter',
    description: 'Find hidden words.',
  },
  {
    id: 'word-shuffle',
    title: 'Word Shuffle',
    description: 'Unscramble the letters.',
  },
];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};
