import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Delete, RotateCcw } from 'lucide-react';
import type { Difficulty, GameResult } from '../../types/game';
import { DIFFICULTY_LABELS } from '../../types/game';
import { WORD_QUEST_CONFIG } from '../../data/wordQuestWords';
import {
  calculateWordQuestScore,
  computeKeyboardStates,
  evaluateWordQuestGuess,
  pickWordQuestTarget,
  validateWordQuestGuess,
  type EvaluatedTile,
  type LetterState,
} from '../../engine/wordQuest';
import { playSound } from '../../utils/sound';

interface WordQuestGameProps {
  difficulty: Difficulty;
  usedWords: Set<string>;
  onComplete: (result: GameResult) => void;
  onBackToGames: () => void;
}

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE'],
];

export function WordQuestGame({
  difficulty,
  usedWords,
  onComplete,
  onBackToGames,
}: WordQuestGameProps) {
  const config = WORD_QUEST_CONFIG[difficulty];
  const { wordLength, maxAttempts } = config;

  const [target, setTarget] = useState<string>(() =>
    pickWordQuestTarget(difficulty, usedWords)
  );
  const [evaluations, setEvaluations] = useState<EvaluatedTile[][]>([]);
  const [currentGuess, setCurrentGuess] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [shakeRow, setShakeRow] = useState<boolean>(false);
  const [finished, setFinished] = useState<'won' | 'failed' | null>(null);

  const finishTimerRef = useRef<number | null>(null);
  const messageTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
      if (messageTimerRef.current) window.clearTimeout(messageTimerRef.current);
    };
  }, []);

  const showTransientMessage = useCallback((text: string, shake = false) => {
    setMessage(text);
    if (shake) {
      setShakeRow(true);
      window.setTimeout(() => setShakeRow(false), 300);
    }
    if (messageTimerRef.current) window.clearTimeout(messageTimerRef.current);
    messageTimerRef.current = window.setTimeout(() => {
      setMessage('');
    }, 1800);
  }, []);

  const handleRestart = useCallback(() => {
    if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    if (messageTimerRef.current) window.clearTimeout(messageTimerRef.current);
    setTarget(pickWordQuestTarget(difficulty, usedWords));
    setEvaluations([]);
    setCurrentGuess('');
    setMessage('');
    setShakeRow(false);
    setFinished(null);
    playSound('tap');
  }, [difficulty, usedWords]);

  const submitGuess = useCallback(() => {
    if (finished) return;

    const validation = validateWordQuestGuess(currentGuess, difficulty);
    if (!validation.valid) {
      playSound('error');
      showTransientMessage(validation.reason || 'Invalid guess.', true);
      return;
    }

    const guessUpper = currentGuess.toUpperCase();
    const evaluated = evaluateWordQuestGuess(guessUpper, target);
    const nextEvaluations = [...evaluations, evaluated];

    setEvaluations(nextEvaluations);
    setCurrentGuess('');

    const isWin = guessUpper === target;
    const isLoss = !isWin && nextEvaluations.length >= maxAttempts;

    if (isWin || isLoss) {
      const attemptsUsed = nextEvaluations.length;
      const score = calculateWordQuestScore(difficulty, isWin, attemptsUsed);
      setFinished(isWin ? 'won' : 'failed');
      setMessage(isWin ? 'Word discovered.' : 'Out of attempts.');
      playSound(isWin ? 'win' : 'error');

      finishTimerRef.current = window.setTimeout(() => {
        onComplete({
          game: 'word-quest',
          difficulty,
          status: isWin ? 'won' : 'failed',
          score,
          correctAnswer: target,
          primaryMetricLabel: 'Attempts',
          primaryMetricValue: `${attemptsUsed} / ${maxAttempts}`,
          secondaryMetricLabel: 'Word Length',
          secondaryMetricValue: `${wordLength} letters`,
        });
      }, 900);
    } else {
      playSound('correct');
    }
  }, [
    currentGuess,
    difficulty,
    evaluations,
    finished,
    maxAttempts,
    onComplete,
    showTransientMessage,
    target,
    wordLength,
  ]);

  const handleKeyInput = useCallback(
    (key: string) => {
      if (finished) return;

      if (key === 'ENTER') {
        submitGuess();
        return;
      }
      if (key === 'BACKSPACE') {
        if (currentGuess.length > 0) {
          setCurrentGuess((prev) => prev.slice(0, -1));
          playSound('tap');
        }
        return;
      }
      if (/^[A-Z]$/.test(key) && currentGuess.length < wordLength) {
        setCurrentGuess((prev) => prev + key);
        playSound('tap');
      }
    },
    [currentGuess.length, finished, submitGuess, wordLength]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        handleKeyInput('ENTER');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKeyInput('BACKSPACE');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleKeyInput(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKeyInput]);

  const keyboardStates = useMemo(
    () => computeKeyboardStates(evaluations),
    [evaluations]
  );

  const attemptsRemaining = Math.max(0, maxAttempts - evaluations.length);

  const tileSizeClass =
    wordLength === 6
      ? 'w-[42px] h-[42px] min-[390px]:w-11 min-[390px]:h-11 sm:w-12 sm:h-12 text-base sm:text-xl'
      : 'w-11 h-11 min-[390px]:w-12 min-[390px]:h-12 sm:w-[52px] sm:h-[52px] text-lg sm:text-2xl';

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center animate-fade-up">
      {/* Subtle Top Meta Row */}
      <div className="w-full flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pb-3 border-b border-[#E3DCF5] dark:border-[#312C45]">
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-[#5E5975] dark:text-[#B1ABC6]">
          <span className="font-bold text-[#171429] dark:text-[#F5F4FA]">
            Word Quest
          </span>
          <span aria-hidden="true">·</span>
          <span>{DIFFICULTY_LABELS[difficulty]}</span>
          <span aria-hidden="true">·</span>
          <span>{wordLength} letters</span>
        </div>
        <div className="text-xs sm:text-sm text-[#5E5975] dark:text-[#B1ABC6] whitespace-nowrap shrink-0">
          Attempts left:{' '}
          <span className="font-mono-num font-semibold text-[#7540D9] dark:text-[#A78BFA]">
            {attemptsRemaining}
          </span>
        </div>
      </div>

      {/* Feedback Line (fixed height prevents layout shift) */}
      <div
        className="h-8 flex items-center justify-center mt-2 mb-1"
        role="status"
        aria-live="polite"
      >
        {message && (
          <span className="text-sm font-medium text-[#171429] dark:text-[#F5F4FA]">
            {message}
          </span>
        )}
      </div>

      {/* Letter Grid */}
      <div
        className="flex flex-col gap-1.5 sm:gap-2 mb-5 sm:mb-6"
        role="grid"
        aria-label="Word Quest guesses"
      >
        {Array.from({ length: maxAttempts }).map((_, rowIndex) => {
          const isEvaluated = rowIndex < evaluations.length;
          const isCurrent = rowIndex === evaluations.length && !finished;
          const rowTiles = isEvaluated ? evaluations[rowIndex] : null;

          return (
            <div
              key={rowIndex}
              role="row"
              className={`flex items-center justify-center gap-1.5 sm:gap-2 ${
                isCurrent && shakeRow ? 'animate-row-shake' : ''
              }`}
            >
              {Array.from({ length: wordLength }).map((__, colIndex) => {
                const tile = rowTiles ? rowTiles[colIndex] : null;
                const letter = tile
                  ? tile.letter
                  : isCurrent
                    ? currentGuess[colIndex] ?? ''
                    : '';
                const state: LetterState = tile ? tile.state : 'empty';

                let tileStyle =
                  'bg-[#FFFFFF] dark:bg-[#1C1A29] border-[#DCD4F2] dark:border-[#342E4C] text-[#171429] dark:text-[#F5F4FA]';

                if (state === 'correct') {
                  tileStyle =
                    'bg-[#2F9E66] border-[#2F9E66] text-white';
                } else if (state === 'present') {
                  tileStyle =
                    'bg-[#E5AD2E] dark:bg-[#D19B26] border-[#E5AD2E] dark:border-[#D19B26] text-white';
                } else if (state === 'absent') {
                  tileStyle =
                    'bg-[#67627A] dark:bg-[#353048] border-[#67627A] dark:border-[#353048] text-white dark:text-[#CBC5DF]';
                } else if (letter) {
                  tileStyle =
                    'bg-[#FFFFFF] dark:bg-[#221F32] border-[#7540D9] dark:border-[#A78BFA] text-[#171429] dark:text-[#F5F4FA] animate-tile-pop';
                }

                const stateLabel =
                  state === 'correct'
                    ? 'correct position'
                    : state === 'present'
                      ? 'wrong position'
                      : state === 'absent'
                        ? 'not in word'
                        : letter
                          ? 'entered'
                          : 'empty';

                return (
                  <div
                    key={colIndex}
                    role="gridcell"
                    aria-label={letter ? `${letter}, ${stateLabel}` : 'Empty tile'}
                    className={`relative flex items-center justify-center font-bold uppercase rounded-xl border-[1.5px] select-none transition-colors duration-150 ${tileSizeClass} ${tileStyle}`}
                  >
                    <span>{letter}</span>
                    {state === 'correct' && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-white/85"
                      />
                    )}
                    {state === 'present' && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full border border-white/90"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* On-Screen Keyboard */}
      <div
        className="w-full max-w-lg flex flex-col gap-1.5 sm:gap-2 select-none"
        aria-label="On-screen keyboard"
      >
        {KEYBOARD_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="flex items-center justify-center gap-1 sm:gap-1.5">
            {row.map((keyVal) => {
              const isAction = keyVal === 'ENTER' || keyVal === 'BACKSPACE';
              const keyState = isAction ? 'empty' : keyboardStates[keyVal] ?? 'empty';

              let keyColor =
                'bg-[#FFFFFF] dark:bg-[#1C1A29] border border-[#E3DCF5] dark:border-[#342E4C] text-[#171429] dark:text-[#F5F4FA] hover:border-[#A78BFA]';

              if (keyVal === 'ENTER') {
                keyColor =
                  'vervix-btn-primary border border-transparent text-white font-semibold';
              } else if (keyState === 'correct') {
                keyColor = 'bg-[#2F9E66] border border-[#2F9E66] text-white';
              } else if (keyState === 'present') {
                keyColor =
                  'bg-[#E5AD2E] dark:bg-[#D19B26] border border-[#E5AD2E] dark:border-[#D19B26] text-white';
              } else if (keyState === 'absent') {
                keyColor =
                  'bg-[#E6E1F2] dark:bg-[#272336] border border-transparent text-[#7D7696] dark:text-[#787192]';
              }

              return (
                <button
                  key={keyVal}
                  type="button"
                  disabled={Boolean(finished)}
                  onClick={() => handleKeyInput(keyVal)}
                  aria-label={
                    keyVal === 'BACKSPACE'
                      ? 'Backspace'
                      : keyVal === 'ENTER'
                        ? 'Submit guess'
                        : keyVal
                  }
                  className={`h-11 sm:h-12 rounded-xl text-[11px] sm:text-sm font-medium flex items-center justify-center transition-colors duration-150 cursor-pointer active:scale-[0.97] disabled:opacity-60 disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7540D9] ${
                    isAction
                      ? 'px-2 sm:px-3.5 min-w-[46px] sm:min-w-[64px]'
                      : 'flex-1 min-w-0 max-w-[44px]'
                  } ${keyColor}`}
                >
                  {keyVal === 'BACKSPACE' ? (
                    <Delete className="w-4 h-4" />
                  ) : keyVal === 'ENTER' ? (
                    'Enter'
                  ) : (
                    keyVal
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Subtle Footer Actions */}
      <div className="w-full flex items-center justify-between pt-5 mt-5 border-t border-[#E3DCF5] dark:border-[#312C45] text-xs text-[#5E5975] dark:text-[#B1ABC6]">
        <button
          type="button"
          onClick={onBackToGames}
          className="hover:text-[#7540D9] dark:hover:text-[#A78BFA] transition-colors cursor-pointer py-1.5 whitespace-nowrap shrink-0"
        >
          Back to Games
        </button>
        <div className="hidden sm:flex items-center gap-3">
          <span>Green: exact</span>
          <span aria-hidden="true">·</span>
          <span>Yellow: misplaced</span>
          <span aria-hidden="true">·</span>
          <span>Grey: absent</span>
        </div>
        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-1.5 hover:text-[#7540D9] dark:hover:text-[#A78BFA] transition-colors cursor-pointer py-1.5 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New Word</span>
        </button>
      </div>
    </div>
  );
}
