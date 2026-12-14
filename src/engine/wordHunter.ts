import type { Difficulty } from '../types/game';
import { WORD_HUNTER_CONFIG, WORD_HUNTER_WORDS } from '../data/wordHunterWords';

export interface GridCell {
  row: number;
  col: number;
}

export interface PlacedWord {
  word: string;
  cells: GridCell[];
}

export interface WordHunterBoard {
  size: number;
  grid: string[][];
  placedWords: PlacedWord[];
  words: string[];
}

type Direction = [number, number];

const EASY_DIRS: Direction[] = [
  [0, 1], // right
  [1, 0], // down
];

const MEDIUM_DIRS: Direction[] = [
  [0, 1], // right
  [1, 0], // down
  [1, 1], // down-right
  [1, -1], // down-left
];

const HARD_DIRS: Direction[] = [
  [0, 1], // right
  [0, -1], // left
  [1, 0], // down
  [-1, 0], // up
  [1, 1], // down-right
  [-1, -1], // up-left
  [1, -1], // down-left
  [-1, 1], // up-right
];

const WEIGHTED_LETTERS =
  'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getDirections(difficulty: Difficulty): Direction[] {
  if (difficulty === 'easy') return EASY_DIRS;
  if (difficulty === 'medium') return MEDIUM_DIRS;
  return HARD_DIRS;
}

export function generateWordHunterBoard(
  difficulty: Difficulty,
  recentWords: Set<string>
): WordHunterBoard {
  const config = WORD_HUNTER_CONFIG[difficulty];
  const { gridSize: size, wordCount } = config;
  const directions = getDirections(difficulty);

  const pool = WORD_HUNTER_WORDS[difficulty].filter((w) => w.length <= size);
  const freshPool = pool.filter((w) => !recentWords.has(w));
  let candidates: string[];
  if (freshPool.length >= wordCount) {
    candidates = shuffleArray(freshPool);
  } else {
    recentWords.clear();
    candidates = shuffleArray(pool);
  }

  // Pick target words ensuring no word is a substring of another selected word
  const chosenWords: string[] = [];
  for (const candidate of candidates) {
    if (chosenWords.length >= wordCount) break;
    const overlaps = chosenWords.some(
      (existing) => existing.includes(candidate) || candidate.includes(existing)
    );
    if (!overlaps) {
      chosenWords.push(candidate);
    }
  }

  // Sort longest first for highest placement success
  const sortedToPlace = [...chosenWords].sort((a, b) => b.length - a.length);

  for (let boardAttempt = 0; boardAttempt < 40; boardAttempt++) {
    const grid: string[][] = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => '')
    );
    const placedWords: PlacedWord[] = [];
    let allPlaced = true;

    for (const word of sortedToPlace) {
      let placed = false;
      const dirOrder = shuffleArray(directions);

      for (let tries = 0; tries < 120 && !placed; tries++) {
        const [dr, dc] = dirOrder[tries % dirOrder.length];
        const minRow = dr < 0 ? word.length - 1 : 0;
        const maxRow = dr > 0 ? size - word.length : size - 1;
        const minCol = dc < 0 ? word.length - 1 : 0;
        const maxCol = dc > 0 ? size - word.length : size - 1;

        if (minRow > maxRow || minCol > maxCol) continue;

        const startRow = minRow + Math.floor(Math.random() * (maxRow - minRow + 1));
        const startCol = minCol + Math.floor(Math.random() * (maxCol - minCol + 1));

        let fits = true;
        const cells: GridCell[] = [];
        for (let i = 0; i < word.length; i++) {
          const r = startRow + dr * i;
          const c = startCol + dc * i;
          const existing = grid[r][c];
          if (existing !== '' && existing !== word[i]) {
            fits = false;
            break;
          }
          cells.push({ row: r, col: c });
        }

        if (fits) {
          for (let i = 0; i < word.length; i++) {
            grid[cells[i].row][cells[i].col] = word[i];
          }
          placedWords.push({ word, cells });
          placed = true;
        }
      }

      if (!placed) {
        allPlaced = false;
        break;
      }
    }

    if (allPlaced) {
      // Fill remaining empty cells with weighted random letters
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (grid[r][c] === '') {
            grid[r][c] =
              WEIGHTED_LETTERS[Math.floor(Math.random() * WEIGHTED_LETTERS.length)];
          }
        }
      }

      for (const w of chosenWords) {
        recentWords.add(w);
      }

      // Present word list alphabetically for effortless scanning
      const displayWords = [...chosenWords].sort();
      return {
        size,
        grid,
        placedWords,
        words: displayWords,
      };
    }
  }

  // Fallback guaranteed deterministic horizontal placement (should practically never trigger)
  const fallbackGrid: string[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () =>
      WEIGHTED_LETTERS[Math.floor(Math.random() * WEIGHTED_LETTERS.length)]
    )
  );
  const fallbackPlaced: PlacedWord[] = [];
  chosenWords.forEach((word, idx) => {
    const row = idx % size;
    const cells: GridCell[] = [];
    for (let i = 0; i < word.length; i++) {
      fallbackGrid[row][i] = word[i];
      cells.push({ row, col: i });
    }
    fallbackPlaced.push({ word, cells });
    recentWords.add(word);
  });

  return {
    size,
    grid: fallbackGrid,
    placedWords: fallbackPlaced,
    words: [...chosenWords].sort(),
  };
}

/**
 * Computes a straight-line cell selection from start to current cell,
 * snapping to the nearest valid axis (horizontal, vertical, or diagonal if allowed).
 */
export function computeSnappedSelection(
  start: GridCell,
  end: GridCell,
  allowDiagonal: boolean,
  gridSize: number
): GridCell[] {
  const dr = end.row - start.row;
  const dc = end.col - start.col;

  if (dr === 0 && dc === 0) {
    return [start];
  }

  const absR = Math.abs(dr);
  const absC = Math.abs(dc);

  let stepR = 0;
  let stepC = 0;
  let steps = 0;

  if (!allowDiagonal) {
    if (absR >= absC) {
      stepR = Math.sign(dr);
      steps = absR;
    } else {
      stepC = Math.sign(dc);
      steps = absC;
    }
  } else {
    const angle = Math.atan2(dr, dc); // -PI..PI
    const octant = Math.round(angle / (Math.PI / 4));
    const octantDirs: Record<number, [number, number]> = {
      0: [0, 1],
      1: [1, 1],
      2: [1, 0],
      3: [1, -1],
      4: [0, -1],
      '-4': [0, -1],
      '-3': [-1, -1],
      '-2': [-1, 0],
      '-1': [-1, 1],
    };
    const [sr, sc] = octantDirs[octant] ?? [0, 1];
    stepR = sr;
    stepC = sc;
    steps = sr !== 0 && sc !== 0 ? Math.max(absR, absC) : sr !== 0 ? absR : absC;
  }

  const cells: GridCell[] = [];
  for (let i = 0; i <= steps; i++) {
    const r = start.row + stepR * i;
    const c = start.col + stepC * i;
    if (r < 0 || r >= gridSize || c < 0 || c >= gridSize) break;
    cells.push({ row: r, col: c });
  }
  return cells;
}

export function validateHunterSelection(
  board: WordHunterBoard,
  selection: GridCell[],
  foundWords: Set<string>,
  difficulty: Difficulty
): string | null {
  if (selection.length < 2) return null;

  const { allowDiagonal, allowReverse } = WORD_HUNTER_CONFIG[difficulty];

  const first = selection[0];
  const last = selection[selection.length - 1];
  const dr = Math.sign(last.row - first.row);
  const dc = Math.sign(last.col - first.col);

  // Enforce difficulty direction rules
  if (!allowDiagonal && dr !== 0 && dc !== 0) {
    return null;
  }
  if (!allowReverse) {
    // Easy: right (0,1) or down (1,0)
    // Medium: right (0,1), down (1,0), down-right (1,1), down-left (1,-1)
    const allowedForward =
      (dr === 0 && dc === 1) ||
      (dr === 1 && dc === 0) ||
      (allowDiagonal && dr === 1 && (dc === 1 || dc === -1));
    if (!allowedForward) {
      return null;
    }
  }

  const forwardStr = selection.map((c) => board.grid[c.row][c.col]).join('');
  if (board.words.includes(forwardStr) && !foundWords.has(forwardStr)) {
    return forwardStr;
  }

  if (allowReverse) {
    const reverseStr = forwardStr.split('').reverse().join('');
    if (board.words.includes(reverseStr) && !foundWords.has(reverseStr)) {
      return reverseStr;
    }
  }

  return null;
}

export function calculateWordHunterScore(
  difficulty: Difficulty,
  foundCount: number,
  totalCount: number
): number {
  const { pointsPerWord, completionBonus } = WORD_HUNTER_CONFIG[difficulty];
  const base = foundCount * pointsPerWord;
  const bonus = foundCount >= totalCount ? completionBonus : 0;
  return base + bonus;
}
