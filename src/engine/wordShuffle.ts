import type { Difficulty } from '../types/game';
import { WORD_SHUFFLE_CONFIG, WORD_SHUFFLE_WORDS } from '../data/wordShuffleWords';

export interface ShuffleTile {
  id: string;
  letter: string;
}

export interface WordShuffleRound {
  target: string;
  tiles: ShuffleTile[];
  maxHints: number;
}

export function pickWordShuffleTarget(
  difficulty: Difficulty,
  usedWords: Set<string>,
  lastWord?: string
): string {
  const pool = WORD_SHUFFLE_WORDS[difficulty];
  let unused = pool.filter((w) => !usedWords.has(w) && w !== lastWord);
  if (unused.length === 0) {
    usedWords.clear();
    unused = pool.filter((w) => w !== lastWord);
  }
  const chosen = unused[Math.floor(Math.random() * unused.length)];
  usedWords.add(chosen);
  return chosen;
}

export function scrambleLetters(word: string, difficulty: Difficulty): ShuffleTile[] {
  const letters = word.split('');
  let best = [...letters];
  let bestScore = Infinity;

  const attempts = difficulty === 'easy' ? 12 : 30;
  for (let a = 0; a < attempts; a++) {
    const arr = [...letters];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    const joined = arr.join('');
    if (joined === word) continue;

    // Count letters that stayed in their original position
    let samePos = 0;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] === letters[i]) samePos++;
    }

    if (difficulty === 'easy') {
      // Easy allows a slightly gentler scramble (still never identical)
      best = arr;
      break;
    } else if (samePos < bestScore) {
      bestScore = samePos;
      best = arr;
      if (samePos === 0) break;
    }
  }

  // Absolute guarantee scrambled !== original
  if (best.join('') === word && best.length >= 2) {
    const first = best[0];
    const swapIdx = best.findIndex((ch) => ch !== first);
    if (swapIdx > 0) {
      [best[0], best[swapIdx]] = [best[swapIdx], best[0]];
    }
  }

  return best.map((letter, idx) => ({
    id: `${word}-${idx}-${letter}-${Math.random().toString(36).slice(2, 6)}`,
    letter,
  }));
}

export function createWordShuffleRound(
  difficulty: Difficulty,
  usedWords: Set<string>,
  lastWord?: string
): WordShuffleRound {
  const target = pickWordShuffleTarget(difficulty, usedWords, lastWord);
  const tiles = scrambleLetters(target, difficulty);
  return {
    target,
    tiles,
    maxHints: WORD_SHUFFLE_CONFIG[difficulty].maxHints,
  };
}

export function shuffleTileOrder(tiles: ShuffleTile[]): ShuffleTile[] {
  if (tiles.length <= 1) return tiles;
  const arr = [...tiles];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure visible reordering when possible
  const sameOrder = arr.every((t, idx) => t.id === tiles[idx].id);
  if (sameOrder && arr.length >= 2) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export function calculateWordShuffleScore(
  difficulty: Difficulty,
  solved: boolean,
  hintsUsed: number
): number {
  if (!solved) return 0;
  const { maxHints, baseScore, hintBonus } = WORD_SHUFFLE_CONFIG[difficulty];
  const unusedHints = Math.max(0, maxHints - hintsUsed);
  return baseScore + unusedHints * hintBonus;
}
