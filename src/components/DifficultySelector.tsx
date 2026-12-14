import { Check } from 'lucide-react';
import {
  GAME_MODES,
  type Difficulty,
  type GameMode,
} from '../types/game';
import { WORD_QUEST_CONFIG } from '../data/wordQuestWords';
import { WORD_HUNTER_CONFIG } from '../data/wordHunterWords';
import { WORD_SHUFFLE_CONFIG } from '../data/wordShuffleWords';

interface DifficultySelectorProps {
  game: GameMode;
  selectedDifficulty: Difficulty;
  onSelectDifficulty: (difficulty: Difficulty) => void;
  onStart: () => void;
  onBack: () => void;
}

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

function getDifficultyOption(game: GameMode, difficulty: Difficulty) {
  if (game === 'word-quest') {
    const cfg = WORD_QUEST_CONFIG[difficulty];
    return {
      label: cfg.label,
      subtitle: cfg.subtitle,
      detail: cfg.detail,
    };
  }
  if (game === 'word-hunter') {
    const cfg = WORD_HUNTER_CONFIG[difficulty];
    return {
      label: cfg.label,
      subtitle: cfg.subtitle,
      detail: cfg.detail,
    };
  }
  const cfg = WORD_SHUFFLE_CONFIG[difficulty];
  return {
    label: cfg.label,
    subtitle: cfg.subtitle,
    detail: cfg.detail,
  };
}

export function DifficultySelector({
  game,
  selectedDifficulty,
  onSelectDifficulty,
  onStart,
  onBack,
}: DifficultySelectorProps) {
  const gameMeta = GAME_MODES.find((g) => g.id === game)!;

  return (
    <div className="w-full max-w-lg mx-auto py-4 sm:py-8 animate-fade-up">
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171429] dark:text-[#F5F4FA]">
          {gameMeta.title}
        </h1>
        <p className="mt-1.5 text-sm text-[#5E5975] dark:text-[#B1ABC6]">
          {gameMeta.description} Select a difficulty to begin.
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label={`${gameMeta.title} difficulty`}
        className="flex flex-col gap-3.5"
      >
        {DIFFICULTIES.map((diff) => {
          const option = getDifficultyOption(game, diff);
          const isSelected = selectedDifficulty === diff;

          return (
            <button
              key={diff}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectDifficulty(diff)}
              className={`w-full text-left rounded-2xl p-4 sm:p-5 border transition-all duration-150 flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7540D9] ${
                isSelected
                  ? 'border-[#7540D9] dark:border-[#A78BFA] bg-[#7540D9]/8 dark:bg-[#7540D9]/18 shadow-[0_8px_22px_-10px_rgba(117,64,217,0.28)]'
                  : 'border-[#E3DCF5] dark:border-[#342E4C] bg-[#FFFFFF] dark:bg-[#1C1A29] hover:border-[#A78BFA] dark:hover:border-[#A78BFA]/60 vervix-card'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-base font-bold text-[#171429] dark:text-[#F5F4FA]">
                    {option.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-[#8B84A6] dark:text-[#7D7698]"
                  >
                    —
                  </span>
                  <span className="text-sm font-medium text-[#2E2945] dark:text-[#E4E0F2]">
                    {option.subtitle}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#5E5975] dark:text-[#B1ABC6]">
                  {option.detail}
                </p>
              </div>

              <div
                aria-hidden="true"
                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                  isSelected
                    ? 'border-[#7540D9] bg-[#7540D9] text-white'
                    : 'border-[#D1C8EC] dark:border-[#463E63]'
                }`}
              >
                {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-7 flex flex-col sm:flex-row items-center gap-3">
        <button
          type="button"
          onClick={onStart}
          className="w-full sm:flex-1 h-11 px-6 rounded-full vervix-btn-primary text-sm font-semibold text-white transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7540D9]"
        >
          Start Game
        </button>
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto h-11 px-6 rounded-full border border-[#E3DCF5] dark:border-[#342E4C] bg-[#FFFFFF] dark:bg-[#1C1A29] text-sm font-medium text-[#171429] dark:text-[#F5F4FA] hover:border-[#A78BFA] transition-colors cursor-pointer whitespace-nowrap"
        >
          Back
        </button>
      </div>
    </div>
  );
}
