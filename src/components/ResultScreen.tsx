import {
  DIFFICULTY_LABELS,
  GAME_MODES,
  type GameResult,
} from '../types/game';

interface ResultScreenProps {
  result: GameResult;
  onPlayAgain: () => void;
  onChangeDifficulty: () => void;
  onReturnHome: () => void;
}

export function ResultScreen({
  result,
  onPlayAgain,
  onChangeDifficulty,
  onReturnHome,
}: ResultScreenProps) {
  const gameMeta = GAME_MODES.find((g) => g.id === result.game)!;

  const statusHeadline =
    result.status === 'won'
      ? 'Solved'
      : result.status === 'completed'
        ? 'Completed'
        : 'Out of Attempts';

  const statusSubtext =
    result.status === 'failed'
      ? 'Better luck on the next round.'
      : result.isNewBest
        ? 'New personal best score.'
        : 'Well played.';

  return (
    <div className="w-full max-w-md mx-auto py-6 sm:py-12 animate-fade-up">
      <div className="relative overflow-hidden bg-[#FFFFFF] dark:bg-[#1C1A29] border border-[#E3DCF5] dark:border-[#342E4C] rounded-[24px] p-6 sm:p-8 text-center vervix-card">
        {/* Subtle Top-Right Lavender Corner Accent */}
        <svg
          aria-hidden="true"
          viewBox="0 0 110 110"
          fill="none"
          className="pointer-events-none absolute top-0 right-0 w-24 h-24"
        >
          <path
            d="M36 0H110V86C74 62 50 36 36 0Z"
            className="fill-[#A78BFA]/30 dark:fill-[#7540D9]/20"
          />
        </svg>

        <div className="relative z-10">
          {/* Game + Difficulty Metadata */}
          <p className="text-xs font-medium text-[#5E5975] dark:text-[#B1ABC6]">
            {gameMeta.title} · {DIFFICULTY_LABELS[result.difficulty]}
          </p>

          {/* Status */}
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#171429] dark:text-[#F5F4FA]">
            {statusHeadline}
          </h1>
          <p className="mt-1 text-sm text-[#5E5975] dark:text-[#B1ABC6]">
            {statusSubtext}
          </p>

          {/* Correct Answer (where applicable) */}
          {result.correctAnswer && (
            <div className="mt-6 py-4 px-4 rounded-2xl bg-[#F5F2FC] dark:bg-[#14121F] border border-[#E3DCF5] dark:border-[#312C45]">
              <div className="text-xs text-[#5E5975] dark:text-[#B1ABC6] mb-1">
                Correct Word
              </div>
              <div className="font-mono-num text-xl sm:text-2xl font-semibold tracking-[0.22em] text-[#7540D9] dark:text-[#A78BFA]">
                {result.correctAnswer}
              </div>
            </div>
          )}

          {/* Score & Primary Metric */}
          <div className="mt-6 pt-5 border-t border-[#E3DCF5] dark:border-[#312C45] grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-[#5E5975] dark:text-[#B1ABC6]">
                Score
              </div>
              <div className="mt-1 font-mono-num text-2xl font-semibold text-[#171429] dark:text-[#F5F4FA]">
                {result.score}
              </div>
            </div>

            <div>
              <div className="text-xs text-[#5E5975] dark:text-[#B1ABC6]">
                {result.primaryMetricLabel}
              </div>
              <div className="mt-1 font-mono-num text-2xl font-semibold text-[#171429] dark:text-[#F5F4FA]">
                {result.primaryMetricValue}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-7 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onPlayAgain}
              className="w-full h-11 px-5 rounded-full vervix-btn-primary text-sm font-semibold text-white transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7540D9]"
            >
              Play Again
            </button>

            <button
              type="button"
              onClick={onReturnHome}
              className="w-full h-11 px-5 rounded-full border border-[#E3DCF5] dark:border-[#342E4C] bg-[#F7F6FC] dark:bg-[#14121F] text-sm font-medium text-[#171429] dark:text-[#F5F4FA] hover:border-[#A78BFA] transition-colors cursor-pointer whitespace-nowrap"
            >
              Return to Home
            </button>

            <button
              type="button"
              onClick={onChangeDifficulty}
              className="mt-1 text-xs text-[#5E5975] dark:text-[#B1ABC6] hover:text-[#7540D9] dark:hover:text-[#A78BFA] transition-colors cursor-pointer py-1.5"
            >
              Change Difficulty
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
