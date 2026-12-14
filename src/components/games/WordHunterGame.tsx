import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import type { Difficulty, GameResult } from '../../types/game';
import { DIFFICULTY_LABELS } from '../../types/game';
import { WORD_HUNTER_CONFIG } from '../../data/wordHunterWords';
import {
  calculateWordHunterScore,
  computeSnappedSelection,
  generateWordHunterBoard,
  validateHunterSelection,
  type GridCell,
  type WordHunterBoard,
} from '../../engine/wordHunter';
import { playSound } from '../../utils/sound';

interface WordHunterGameProps {
  difficulty: Difficulty;
  recentWords: Set<string>;
  onComplete: (result: GameResult) => void;
  onBackToGames: () => void;
}

interface FoundWordPath {
  word: string;
  cells: GridCell[];
}

export function WordHunterGame({
  difficulty,
  recentWords,
  onComplete,
  onBackToGames,
}: WordHunterGameProps) {
  const config = WORD_HUNTER_CONFIG[difficulty];

  const [board, setBoard] = useState<WordHunterBoard>(() =>
    generateWordHunterBoard(difficulty, recentWords)
  );
  const [foundPaths, setFoundPaths] = useState<FoundWordPath[]>([]);
  const [dragStart, setDragStart] = useState<GridCell | null>(null);
  const [activeSelection, setActiveSelection] = useState<GridCell[]>([]);
  const [tapAnchor, setTapAnchor] = useState<GridCell | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [completed, setCompleted] = useState<boolean>(false);

  const gridRef = useRef<HTMLDivElement | null>(null);
  const isPointerDownRef = useRef<boolean>(false);
  const didDragMoveRef = useRef<boolean>(false);
  const finishTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    };
  }, []);

  const foundSet = useMemo(
    () => new Set(foundPaths.map((p) => p.word)),
    [foundPaths]
  );

  const activeCellKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const c of activeSelection) {
      keys.add(`${c.row}-${c.col}`);
    }
    if (tapAnchor) {
      keys.add(`${tapAnchor.row}-${tapAnchor.col}`);
    }
    return keys;
  }, [activeSelection, tapAnchor]);

  const foundCellKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const p of foundPaths) {
      for (const c of p.cells) {
        keys.add(`${c.row}-${c.col}`);
      }
    }
    return keys;
  }, [foundPaths]);

  const handleRestart = useCallback(() => {
    if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    setBoard(generateWordHunterBoard(difficulty, recentWords));
    setFoundPaths([]);
    setDragStart(null);
    setActiveSelection([]);
    setTapAnchor(null);
    setStatusMessage('');
    setCompleted(false);
    playSound('tap');
  }, [difficulty, recentWords]);

  const getCellFromPoint = useCallback(
    (clientX: number, clientY: number): GridCell | null => {
      const el = gridRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;

      const relX = Math.max(0, Math.min(rect.width - 0.01, clientX - rect.left));
      const relY = Math.max(0, Math.min(rect.height - 0.01, clientY - rect.top));

      const col = Math.floor((relX / rect.width) * board.size);
      const row = Math.floor((relY / rect.height) * board.size);

      return {
        row: Math.max(0, Math.min(board.size - 1, row)),
        col: Math.max(0, Math.min(board.size - 1, col)),
      };
    },
    [board.size]
  );

  const commitSelection = useCallback(
    (selection: GridCell[]) => {
      if (completed || selection.length < 2) return;

      const matched = validateHunterSelection(board, selection, foundSet, difficulty);
      if (matched) {
        const nextFound = [...foundPaths, { word: matched, cells: selection }];
        setFoundPaths(nextFound);
        setStatusMessage(`Found ${matched}`);
        const allFound = nextFound.length >= board.words.length;

        if (allFound) {
          setCompleted(true);
          setStatusMessage('All words discovered.');
          playSound('win');
          const score = calculateWordHunterScore(
            difficulty,
            nextFound.length,
            board.words.length
          );
          finishTimerRef.current = window.setTimeout(() => {
            onComplete({
              game: 'word-hunter',
              difficulty,
              status: 'completed',
              score,
              primaryMetricLabel: 'Words Found',
              primaryMetricValue: `${nextFound.length} / ${board.words.length}`,
              secondaryMetricLabel: 'Grid Size',
              secondaryMetricValue: `${board.size} × ${board.size}`,
            });
          }, 800);
        } else {
          playSound('correct');
        }
      }
    },
    [board, completed, difficulty, foundPaths, foundSet, onComplete]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (completed) return;
    const cell = getCellFromPoint(e.clientX, e.clientY);
    if (!cell) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    isPointerDownRef.current = true;
    didDragMoveRef.current = false;
    setDragStart(cell);
    setActiveSelection([cell]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current || !dragStart || completed) return;
    const cell = getCellFromPoint(e.clientX, e.clientY);
    if (!cell) return;

    if (cell.row !== dragStart.row || cell.col !== dragStart.col) {
      didDragMoveRef.current = true;
      setTapAnchor(null);
    }

    const snapped = computeSnappedSelection(
      dragStart,
      cell,
      config.allowDiagonal,
      board.size
    );
    setActiveSelection(snapped);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    isPointerDownRef.current = false;

    if (didDragMoveRef.current && activeSelection.length > 1) {
      commitSelection(activeSelection);
      setTapAnchor(null);
    } else if (dragStart) {
      // Tap-start then tap-end accessibility interaction
      if (!tapAnchor) {
        setTapAnchor(dragStart);
        playSound('tap');
      } else if (tapAnchor.row === dragStart.row && tapAnchor.col === dragStart.col) {
        setTapAnchor(null);
      } else {
        const tappedLine = computeSnappedSelection(
          tapAnchor,
          dragStart,
          config.allowDiagonal,
          board.size
        );
        commitSelection(tappedLine);
        setTapAnchor(null);
      }
    }

    setDragStart(null);
    setActiveSelection([]);
  };

  const handlePointerCancel = () => {
    isPointerDownRef.current = false;
    setDragStart(null);
    setActiveSelection([]);
  };

  const selectedPreview = useMemo(() => {
    if (activeSelection.length > 0) {
      return activeSelection.map((c) => board.grid[c.row][c.col]).join('');
    }
    if (tapAnchor) {
      return board.grid[tapAnchor.row][tapAnchor.col];
    }
    return '';
  }, [activeSelection, board.grid, tapAnchor]);

  const remainingCount = board.words.length - foundPaths.length;

  const letterSizeClass =
    board.size >= 12
      ? 'text-[10px] min-[380px]:text-xs sm:text-sm'
      : board.size >= 10
        ? 'text-xs min-[380px]:text-sm sm:text-base'
        : 'text-sm sm:text-lg';

  const lineStrokeWidth =
    board.size >= 12 ? 6.2 : board.size >= 10 ? 7.4 : 9.2;

  const cellToSvgCoord = (index: number) => ((index + 0.5) / board.size) * 100;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col animate-fade-up">
      {/* Subtle Top Meta Row */}
      <div className="w-full flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pb-3 border-b border-[#E3DCF5] dark:border-[#312C45]">
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-[#5E5975] dark:text-[#B1ABC6]">
          <span className="font-bold text-[#171429] dark:text-[#F5F4FA]">
            Word Hunter
          </span>
          <span aria-hidden="true">·</span>
          <span>{DIFFICULTY_LABELS[difficulty]}</span>
          <span aria-hidden="true">·</span>
          <span>
            {board.size} × {board.size}
          </span>
        </div>
        <div className="text-xs sm:text-sm text-[#5E5975] dark:text-[#B1ABC6] whitespace-nowrap shrink-0">
          Remaining:{' '}
          <span className="font-mono-num font-semibold text-[#7540D9] dark:text-[#A78BFA]">
            {remainingCount}
          </span>
          <span className="hidden sm:inline">
            {' '}
            / {board.words.length}
          </span>
        </div>
      </div>

      {/* Active Selection Readout */}
      <div className="h-8 flex items-center justify-center mt-2 mb-2">
        {selectedPreview ? (
          <span className="font-mono-num text-sm font-semibold tracking-[0.22em] text-[#7540D9] dark:text-[#A78BFA]">
            {selectedPreview}
          </span>
        ) : statusMessage ? (
          <span className="text-sm font-medium text-[#7540D9] dark:text-[#A78BFA]">
            {statusMessage}
          </span>
        ) : (
          <span className="text-xs text-[#5E5975] dark:text-[#B1ABC6]">
            Drag across letters to highlight a word
          </span>
        )}
      </div>

      {/* Main Layout: Grid + Word List */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,520px)_240px] justify-center items-start gap-5 sm:gap-6">
        {/* Interactive Letter Grid */}
        <div className="w-full max-w-[460px] sm:max-w-[500px] lg:max-w-[520px] mx-auto bg-[#FFFFFF] dark:bg-[#1C1A29] border border-[#E3DCF5] dark:border-[#342E4C] rounded-[24px] p-1.5 sm:p-3.5 vervix-card">
          <div
            ref={gridRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            className="relative aspect-square w-full select-none touch-none cursor-pointer"
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${board.size}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${board.size}, minmax(0, 1fr))`,
            }}
            role="application"
            aria-label={`Word search grid ${board.size} by ${board.size}`}
          >
            {/* SVG Highlights Layer */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full z-0"
              aria-hidden="true"
            >
              {foundPaths.map((fp) => {
                const start = fp.cells[0];
                const end = fp.cells[fp.cells.length - 1];
                return (
                  <line
                    key={fp.word}
                    x1={cellToSvgCoord(start.col)}
                    y1={cellToSvgCoord(start.row)}
                    x2={cellToSvgCoord(end.col)}
                    y2={cellToSvgCoord(end.row)}
                    stroke="rgba(167, 139, 250, 0.34)"
                    strokeWidth={lineStrokeWidth}
                    strokeLinecap="round"
                  />
                );
              })}

              {activeSelection.length >= 1 && (
                <line
                  x1={cellToSvgCoord(activeSelection[0].col)}
                  y1={cellToSvgCoord(activeSelection[0].row)}
                  x2={cellToSvgCoord(activeSelection[activeSelection.length - 1].col)}
                  y2={cellToSvgCoord(activeSelection[activeSelection.length - 1].row)}
                  stroke="rgba(117, 64, 217, 0.45)"
                  strokeWidth={lineStrokeWidth}
                  strokeLinecap="round"
                />
              )}

              {tapAnchor && activeSelection.length === 0 && (
                <circle
                  cx={cellToSvgCoord(tapAnchor.col)}
                  cy={cellToSvgCoord(tapAnchor.row)}
                  r={lineStrokeWidth / 2}
                  fill="rgba(117, 64, 217, 0.42)"
                />
              )}
            </svg>

            {/* Letter Cells */}
            {board.grid.map((row, rIdx) =>
              row.map((letter, cIdx) => {
                const key = `${rIdx}-${cIdx}`;
                const isActive = activeCellKeys.has(key);
                const isFound = foundCellKeys.has(key);

                return (
                  <div
                    key={key}
                    className={`relative z-10 flex items-center justify-center font-semibold leading-none transition-colors duration-100 ${letterSizeClass} ${
                      isActive
                        ? 'text-[#171429] dark:text-[#FFFFFF]'
                        : isFound
                          ? 'text-[#3A1D78] dark:text-[#F5F4FA]'
                          : 'text-[#171429] dark:text-[#E6E2F5]'
                    }`}
                  >
                    {letter}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Word List Panel */}
        <aside className="w-full max-w-[460px] sm:max-w-[500px] lg:max-w-none mx-auto bg-[#FFFFFF] dark:bg-[#1C1A29] border border-[#E3DCF5] dark:border-[#342E4C] rounded-[24px] p-4 sm:p-5 vervix-card">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E3DCF5] dark:border-[#312C45]">
            <h2 className="text-sm font-bold text-[#171429] dark:text-[#F5F4FA]">
              Words to Find
            </h2>
            <span className="font-mono-num text-xs text-[#5E5975] dark:text-[#B1ABC6]">
              {foundPaths.length}/{board.words.length}
            </span>
          </div>

          <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-1 gap-x-4 gap-y-2">
            {board.words.map((word) => {
              const isFound = foundSet.has(word);
              return (
                <li
                  key={word}
                  className={`flex items-center justify-between text-sm tracking-wide transition-colors duration-150 ${
                    isFound
                      ? 'text-[#8B84A6] dark:text-[#787192] line-through'
                      : 'text-[#171429] dark:text-[#F5F4FA] font-medium'
                  }`}
                >
                  <span>{word}</span>
                  {isFound && (
                    <Check
                      className="w-3.5 h-3.5 text-[#7540D9] dark:text-[#A78BFA] shrink-0 ml-1"
                      aria-label="Found"
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </aside>
      </div>

      {/* Subtle Footer Actions */}
      <div className="w-full flex items-center justify-between pt-5 mt-6 border-t border-[#E3DCF5] dark:border-[#312C45] text-xs text-[#5E5975] dark:text-[#B1ABC6]">
        <button
          type="button"
          onClick={onBackToGames}
          className="hover:text-[#7540D9] dark:hover:text-[#A78BFA] transition-colors cursor-pointer py-1.5 whitespace-nowrap shrink-0"
        >
          Back to Games
        </button>
        <span className="hidden sm:inline">{config.detail}</span>
        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-1.5 hover:text-[#7540D9] dark:hover:text-[#A78BFA] transition-colors cursor-pointer py-1.5 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New Grid</span>
        </button>
      </div>
    </div>
  );
}
