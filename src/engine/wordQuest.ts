import type { Difficulty } from '../types/game';
import {
  WORD_QUEST_CONFIG,
  WORD_QUEST_TARGETS,
  WORD_QUEST_VALID_SET,
} from '../data/wordQuestWords';

export type LetterState = 'correct' | 'present' | 'absent' | 'empty';

export interface EvaluatedTile {
  letter: string;
  state: LetterState;
}

export function pickWordQuestTarget(
  difficulty: Difficulty,
  usedWords: Set<string>
): string {
  const pool = WORD_QUEST_TARGETS[difficulty];
  const unused = pool.filter((w) => !usedWords.has(w));
  const candidates = unused.length > 0 ? unused : pool;
  if (unused.length === 0) {
    usedWords.clear();
  }
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  usedWords.add(chosen);
  return chosen;
}

export function validateWordQuestGuess(
  guess: string,
  difficulty: Difficulty
): { valid: boolean; reason?: string } {
  const { wordLength } = WORD_QUEST_CONFIG[difficulty];
  const clean = guess.trim().toUpperCase();

  if (clean.length < wordLength) {
    return { valid: false, reason: `Enter a ${wordLength}-letter word.` };
  }
  if (!/^[A-Z]+$/.test(clean)) {
    return { valid: false, reason: 'Letters A–Z only.' };
  }
  if (!WORD_QUEST_VALID_SET[difficulty].has(clean)) {
    return { valid: false, reason: 'Not in word list.' };
  }
  return { valid: true };
}

/**
 * Standard two-pass Wordle-style evaluation that handles repeated letters accurately.
 */
export function evaluateWordQuestGuess(
  guess: string,
  target: string
): EvaluatedTile[] {
  const g = guess.toUpperCase().split('');
  const t = target.toUpperCase().split('');
  const result: EvaluatedTile[] = g.map((letter) => ({
    letter,
    state: 'absent',
  }));

  const remainingCounts: Record<string, number> = {};

  // Pass 1: exact matches
  for (let i = 0; i < t.length; i++) {
    if (g[i] === t[i]) {
      result[i].state = 'correct';
    } else {
      remainingCounts[t[i]] = (remainingCounts[t[i]] || 0) + 1;
    }
  }

  // Pass 2: misplaced letters
  for (let i = 0; i < g.length; i++) {
    if (result[i].state === 'correct') continue;
    const ch = g[i];
    if ((remainingCounts[ch] || 0) > 0) {
      result[i].state = 'present';
      remainingCounts[ch] -= 1;
    }
  }

  return result;
}

const PRIORITY: Record<LetterState, number> = {
  empty: 0,
  absent: 1,
  present: 2,
  correct: 3,
};

export function computeKeyboardStates(
  evaluations: EvaluatedTile[][]
): Record<string, LetterState> {
  const map: Record<string, LetterState> = {};
  for (const row of evaluations) {
    for (const tile of row) {
      const prev = map[tile.letter] ?? 'empty';
      if (PRIORITY[tile.state] > PRIORITY[prev]) {
        map[tile.letter] = tile.state;
      }
    }
  }
  return map;
}

export function calculateWordQuestScore(
  difficulty: Difficulty,
  won: boolean,
  attemptsUsed: number
): number {
  if (!won) return 0;
  const { maxAttempts, baseScore, attemptBonus } = WORD_QUEST_CONFIG[difficulty];
  const remaining = Math.max(0, maxAttempts - attemptsUsed);
  return baseScore + remaining * attemptBonus;
}
