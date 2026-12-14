import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lightbulb, RotateCcw, Shuffle } from 'lucide-react';
import type { Difficulty, GameResult } from '../../types/game';
import { DIFFICULTY_LABELS } from '../../types/game';
import {
  calculateWordShuffleScore,
  createWordShuffleRound,
  shuffleTileOrder,
  type ShuffleTile,
  type WordShuffleRound,
} from '../../engine/wordShuffle';
import { playSound } from '../../utils/sound';

interface WordShuffleGameProps {
  difficulty: Difficulty;
  usedWords: Set<string>;
  lastWordRef: React.MutableRefObject<string | undefined>;
  onComplete: (result: GameResult) => void;
  onBackToGames: () => void;
}

export function WordShuffleGame({
  difficulty,
  usedWords,
  lastWordRef,
  onComplete,
  onBackToGames,
}: WordShuffleGameProps) {
  const [round, setRound] = useState<WordShuffleRound>(() => {
    const r = createWordShuffleRound(difficulty, usedWords, lastWordRef.current);
    lastWordRef.current = r.target;
    return r;
  });

  // Pool order of all tiles for the current round
  const [poolTiles, setPoolTiles] = useState<ShuffleTile[]>(() => round.tiles);
  // Placed tiles by slot index (null = empty slot)
  const [answerSlots, setAnswerSlots] = useState<(ShuffleTile | null)[]>(() =>
    Array(round.target.length).fill(null)
  );
  // Slot indices revealed & locked by Hint
  const [lockedIndices, setLockedIndices] = useState<Set<number>>(() => new Set());
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [wrongAttempts, setWrongAttempts] = useState<number>(0);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'neutral' | 'error' | 'success' }>({
    text: '',
    tone: 'neutral',
  });
  const [shakeAnswer, setShakeAnswer] = useState<boolean>(false);
  const [solved, setSolved] = useState<boolean>(false);

  const finishTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    };
  }, []);

  const placedTileIds = useMemo(() => {
    const ids = new Set<string>();
    for (const tile of answerSlots) {
      if (tile) ids.add(tile.id);
    }
    return ids;
  }, [answerSlots]);

  const startFreshWord = useCallback(() => {
    if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    const next = createWordShuffleRound(difficulty, usedWords, lastWordRef.current);
    lastWordRef.current = next.target;
    setRound(next);
    setPoolTiles(next.tiles);
    setAnswerSlots(Array(next.target.length).fill(null));
    setLockedIndices(new Set());
    setHintsUsed(0);
    setWrongAttempts(0);
    setFeedback({ text: '', tone: 'neutral' });
    setShakeAnswer(false);
    setSolved(false);
    playSound('tap');
  }, [difficulty, lastWordRef, usedWords]);

  const handleSelectPoolTile = useCallback(
    (tile: ShuffleTile) => {
      if (solved || placedTileIds.has(tile.id)) return;
      const nextEmptyIdx = answerSlots.findIndex((slot) => slot === null);
      if (nextEmptyIdx === -1) return;

      const updated = [...answerSlots];
      updated[nextEmptyIdx] = tile;
      setAnswerSlots(updated);
      setFeedback({ text: '', tone: 'neutral' });
      playSound('tap');
    },
    [answerSlots, placedTileIds, solved]
  );

  const handleRemoveAnswerTile = useCallback(
    (slotIdx: number) => {
      if (solved || lockedIndices.has(slotIdx) || !answerSlots[slotIdx]) return;
      const updated = [...answerSlots];
      updated[slotIdx] = null;
      setAnswerSlots(updated);
      setFeedback({ text: '', tone: 'neutral' });
      playSound('tap');
    },
    [answerSlots, lockedIndices, solved]
  );

  const handleClear = useCallback(() => {
    if (solved) return;
    setAnswerSlots((prev) =>
      prev.map((tile, idx) => (lockedIndices.has(idx) ? tile : null))
    );
    setFeedback({ text: '', tone: 'neutral' });
    playSound('tap');
  }, [lockedIndices, solved]);

  const handleShufflePool = useCallback(() => {
    if (solved) return;
    setPoolTiles((prev) => shuffleTileOrder(prev));
    playSound('tap');
  }, [solved]);

  const handleUseHint = useCallback(() => {
    if (solved || hintsUsed >= round.maxHints) return;

    // Find first slot index that is not locked and does not already hold the right letter
    let revealIdx = -1;
    for (let i = 0; i < round.target.length; i++) {
      if (!lockedIndices.has(i) && answerSlots[i]?.letter !== round.target[i]) {
        revealIdx = i;
        break;
      }
    }
    // If all letters happen to match but aren't locked yet, lock the first unlocked index
    if (revealIdx === -1) {
      for (let i = 0; i < round.target.length; i++) {
        if (!lockedIndices.has(i)) {
          revealIdx = i;
          break;
        }
      }
    }
    if (revealIdx === -1) return;

    const neededLetter = round.target[revealIdx];
    const nextSlots = [...answerSlots];

    // Prefer an unplaced pool tile with the needed letter
    let chosenTile = poolTiles.find(
      (t) => t.letter === neededLetter && !placedTileIds.has(t.id)
    );

    if (!chosenTile) {
      // Otherwise relocate from another unlocked slot
      const donorIdx = nextSlots.findIndex(
        (t, idx) =>
          t !== null &&
          t.letter === neededLetter &&
          idx !== revealIdx &&
          !lockedIndices.has(idx)
      );
      if (donorIdx !== -1) {
        chosenTile = nextSlots[donorIdx]!;
        nextSlots[donorIdx] = null;
      }
    }

    if (!chosenTile) return;

    // Place chosen tile into revealIdx (any existing unlocked tile there returns to pool)
    nextSlots[revealIdx] = chosenTile;

    const nextLocked = new Set(lockedIndices);
    nextLocked.add(revealIdx);

    setAnswerSlots(nextSlots);
    setLockedIndices(nextLocked);
    setHintsUsed((h) => h + 1);
    setFeedback({
      text: `Letter ${revealIdx + 1} revealed.`,
      tone: 'neutral',
    });
    playSound('hint');
  }, [answerSlots, hintsUsed, lockedIndices, placedTileIds, poolTiles, round, solved]);

  const isAnswerComplete = answerSlots.every((slot) => slot !== null);

  const handleSubmit = useCallback(() => {
    if (solved || !isAnswerComplete) return;

    const guess = answerSlots.map((t) => t?.letter ?? '').join('');
    if (guess === round.target) {
      setSolved(true);
      setFeedback({ text: 'Correct!', tone: 'success' });
      playSound('win');

      const score = calculateWordShuffleScore(difficulty, true, hintsUsed);
      finishTimerRef.current = window.setTimeout(() => {
        onComplete({
          game: 'word-shuffle',
          difficulty,
          status: 'won',
          score,
          correctAnswer: round.target,
          primaryMetricLabel: 'Hints Used',
          primaryMetricValue: `${hintsUsed} / ${round.maxHints}`,
          secondaryMetricLabel: 'Word Length',
          secondaryMetricValue: `${round.target.length} letters`,
        });
      }, 650);
    } else {
      setWrongAttempts((w) => w + 1);
      setFeedback({ text: 'Not quite — try rearranging the letters.', tone: 'error' });
      setShakeAnswer(true);
      playSound('error');
      window.setTimeout(() => setShakeAnswer(false), 300);
    }
  }, [
    answerSlots,
    difficulty,
    hintsUsed,
    isAnswerComplete,
    onComplete,
    round.maxHints,
    round.target,
    solved,
  ]);

  const handleRevealGiveUp = useCallback(() => {
    if (solved) return;
    playSound('error');
    onComplete({
      game: 'word-shuffle',
      difficulty,
      status: 'failed',
      score: 0,
      correctAnswer: round.target,
      primaryMetricLabel: 'Hints Used',
      primaryMetricValue: `${hintsUsed} / ${round.maxHints}`,
      secondaryMetricLabel: 'Word Length',
      secondaryMetricValue: `${round.target.length} letters`,
    });
  }, [difficulty, hintsUsed, onComplete, round.maxHints, round.target, solved]);

  // Physical keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (solved || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        for (let i = answerSlots.length - 1; i >= 0; i--) {
          if (answerSlots[i] && !lockedIndices.has(i)) {
            handleRemoveAnswerTile(i);
            break;
          }
        }
        return;
      }
      if (/^[a-zA-Z]$/.test(e.key)) {
        const upper = e.key.toUpperCase();
        const available = poolTiles.find(
          (t) => t.letter === upper && !placedTileIds.has(t.id)
        );
        if (available) {
          e.preventDefault();
          handleSelectPoolTile(available);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    answerSlots,
    handleRemoveAnswerTile,
    handleSelectPoolTile,
    handleSubmit,
    lockedIndices,
    placedTileIds,
    poolTiles,
    solved,
  ]);

  const hintsRemaining = Math.max(0, round.maxHints - hintsUsed);
  const wordLen = round.target.length;

  const tileSizing =
    wordLen >= 9
      ? 'w-[26px] h-9 min-[375px]:w-[30px] min-[375px]:h-10 min-[420px]:w-8 min-[420px]:h-10 sm:w-11 sm:h-12 text-xs min-[375px]:text-sm sm:text-xl'
      : wordLen >= 7
        ? 'w-8 h-10 min-[390px]:w-9 min-[390px]:h-11 sm:w-12 sm:h-13 text-sm min-[390px]:text-base sm:text-xl'
        : 'w-11 h-12 sm:w-13 sm:h-14 text-lg sm:text-2xl';

  const hasUnlockedPlaced = answerSlots.some(
    (tile, idx) => tile !== null && !lockedIndices.has(idx)
  );

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center animate-fade-up">
      {/* Subtle Top Meta Row */}
      <div className="w-full flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pb-3 border-b border-[#E3DCF5] dark:border-[#312C45]">
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-[#5E5975] dark:text-[#B1ABC6]">
          <span className="font-bold text-[#171429] dark:text-[#F5F4FA]">
            Word Shuffle
          </span>
          <span aria-hidden="true">·</span>
          <span>{DIFFICULTY_LABELS[difficulty]}</span>
          <span aria-hidden="true">·</span>
          <span>{wordLen} letters</span>
        </div>
        <div className="text-xs sm:text-sm text-[#5E5975] dark:text-[#B1ABC6] whitespace-nowrap shrink-0">
          Hints left:{' '}
          <span className="font-mono-num font-semibold text-[#7540D9] dark:text-[#A78BFA]">
            {hintsRemaining}
          </span>
          <span> / {round.maxHints}</span>
        </div>
      </div>

      {/* Main Play Workspace */}
      <div className="relative overflow-hidden w-full mt-5 sm:mt-6 bg-[#FFFFFF] dark:bg-[#1C1A29] border border-[#E3DCF5] dark:border-[#342E4C] rounded-[24px] px-3 py-6 sm:px-8 sm:py-9 flex flex-col items-center vervix-card">
        {/* Feedback Line */}
        <div
          className="h-6 flex items-center justify-center mb-5"
          role="status"
          aria-live="polite"
        >
          {feedback.text ? (
            <span
              className={`text-sm font-medium ${
                feedback.tone === 'success'
                  ? 'text-[#2F9E66] dark:text-[#6EE7B7]'
                  : feedback.tone === 'error'
                    ? 'text-[#C24157] dark:text-[#F28B9C]'
                    : 'text-[#7540D9] dark:text-[#A78BFA]'
              }`}
            >
              {feedback.text}
            </span>
          ) : (
            <span className="text-xs text-[#5E5975] dark:text-[#B1ABC6]">
              Tap or type letters to form the hidden word
            </span>
          )}
        </div>

        {/* Answer Slots */}
        <div
          className={`flex items-center justify-center gap-1 sm:gap-2 mb-7 sm:mb-8 max-w-full ${
            shakeAnswer ? 'animate-row-shake' : ''
          }`}
          aria-label="Your answer"
        >
          {answerSlots.map((tile, idx) => {
            const isLocked = lockedIndices.has(idx);
            let slotClass =
              'border-dashed border-[#D3CBEB] dark:border-[#413A5E] bg-[#F7F6FC] dark:bg-[#14121F]';

            if (solved) {
              slotClass = 'border-[#2F9E66] bg-[#2F9E66] text-white';
            } else if (isLocked && tile) {
              slotClass =
                'border-[#7540D9] dark:border-[#A78BFA] bg-[#7540D9]/12 dark:bg-[#7540D9]/25 text-[#7540D9] dark:text-[#F5F4FA] cursor-default';
            } else if (tile) {
              slotClass =
                'border-[#7540D9] dark:border-[#A78BFA] bg-[#FFFFFF] dark:bg-[#262238] text-[#171429] dark:text-[#F5F4FA] hover:border-[#5D2BC0] cursor-pointer animate-tile-pop';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={!tile || isLocked || solved}
                onClick={() => handleRemoveAnswerTile(idx)}
                aria-label={
                  tile
                    ? isLocked
                      ? `Hint letter ${tile.letter}, locked`
                      : `Remove ${tile.letter}`
                    : `Empty slot ${idx + 1}`
                }
                className={`relative rounded-xl border-[1.5px] font-bold uppercase flex items-center justify-center select-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7540D9] ${tileSizing} ${slotClass}`}
              >
                <span>{tile?.letter ?? ''}</span>
                {isLocked && !solved && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-[#7540D9] dark:bg-[#A78BFA]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Scrambled Letter Pool */}
        <div
          className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-8"
          aria-label="Scrambled letters"
        >
          {poolTiles.map((tile) => {
            const isUsed = placedTileIds.has(tile.id);
            return (
              <button
                key={tile.id}
                type="button"
                disabled={isUsed || solved}
                onClick={() => handleSelectPoolTile(tile)}
                aria-label={`Select letter ${tile.letter}`}
                className={`rounded-xl border font-bold uppercase flex items-center justify-center select-none transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7540D9] ${tileSizing} ${
                  isUsed
                    ? 'border-[#E3DCF5] dark:border-[#2C2740] bg-[#F7F6FC] dark:bg-[#14121F] text-transparent opacity-35 cursor-default'
                    : 'border-[#DCD4F2] dark:border-[#3A3454] bg-[#F4F0FC] dark:bg-[#262238] text-[#281E4A] dark:text-[#F5F4FA] hover:border-[#7540D9] dark:hover:border-[#A78BFA] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer'
                }`}
              >
                {tile.letter}
              </button>
            );
          })}
        </div>

        {/* Action Controls */}
        <div className="w-full flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <button
            type="button"
            disabled={solved}
            onClick={handleShufflePool}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full border border-[#E3DCF5] dark:border-[#342E4C] bg-[#F7F6FC] dark:bg-[#14121F] text-sm font-medium text-[#171429] dark:text-[#F5F4FA] hover:border-[#A78BFA] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-default whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-4 h-4 text-[#7540D9] dark:text-[#A78BFA]" />
            <span>Shuffle</span>
          </button>

          <button
            type="button"
            disabled={solved || !hasUnlockedPlaced}
            onClick={handleClear}
            className="inline-flex items-center justify-center h-10 px-4 rounded-full border border-[#E3DCF5] dark:border-[#342E4C] bg-[#F7F6FC] dark:bg-[#14121F] text-sm font-medium text-[#171429] dark:text-[#F5F4FA] hover:border-[#A78BFA] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-default whitespace-nowrap shrink-0"
          >
            Clear
          </button>

          <button
            type="button"
            disabled={solved || hintsRemaining <= 0}
            onClick={handleUseHint}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full border border-[#E3DCF5] dark:border-[#342E4C] bg-[#F7F6FC] dark:bg-[#14121F] text-sm font-medium text-[#171429] dark:text-[#F5F4FA] hover:border-[#A78BFA] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-default whitespace-nowrap shrink-0"
          >
            <Lightbulb className="w-4 h-4 text-[#7540D9] dark:text-[#A78BFA]" />
            <span>Hint ({hintsRemaining})</span>
          </button>

          <button
            type="button"
            disabled={solved || !isAnswerComplete}
            onClick={handleSubmit}
            className="inline-flex items-center justify-center h-10 px-6 rounded-full vervix-btn-primary text-sm font-semibold text-white transition-all cursor-pointer disabled:opacity-40 disabled:cursor-default whitespace-nowrap shrink-0"
          >
            Submit
          </button>
        </div>

        {/* Reveal Answer Option if stuck */}
        {wrongAttempts >= 1 && !solved && (
          <button
            type="button"
            onClick={handleRevealGiveUp}
            className="mt-5 text-xs text-[#5E5975] dark:text-[#B1ABC6] hover:text-[#7540D9] dark:hover:text-[#A78BFA] underline underline-offset-4 transition-colors cursor-pointer"
          >
            Reveal Answer
          </button>
        )}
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
        <button
          type="button"
          onClick={startFreshWord}
          className="inline-flex items-center gap-1.5 hover:text-[#7540D9] dark:hover:text-[#A78BFA] transition-colors cursor-pointer py-1.5 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New Word</span>
        </button>
      </div>
    </div>
  );
}
