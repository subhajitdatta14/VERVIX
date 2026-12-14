import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { GAME_MODES, type GameMode, type StoredStats } from '../types/game';
import { VervixVMark } from './Header';

interface HomeDashboardProps {
  stats: StoredStats;
  onSelectGame: (game: GameMode) => void;
  onOpenCredit: () => void;
}

function GameCardIcon({ mode }: { mode: GameMode }) {
  if (mode === 'word-quest') {
    // 4x3 rounded tile grid matching the reference icon
    const tiles = [
      // row 0
      'fill-[#47445C] dark:fill-[#8B5CF6]',
      'fill-[#7540D9] dark:fill-[#7540D9]',
      'fill-[#7540D9] dark:fill-[#A78BFA]',
      'fill-[#47445C] dark:fill-[#5E5876]',
      // row 1
      'fill-[#5B5670] dark:fill-[#9D85E8]',
      'fill-[#5B5670] dark:fill-[#B7A6EE]',
      'fill-[#F2B830] dark:fill-[#686280]',
      'fill-[#5B5670] dark:fill-[#4D4863]',
      // row 2
      'fill-[#7540D9] dark:fill-[#7B69B8]',
      'fill-[#F2B830] dark:fill-[#A78BFA]',
      'fill-[#5B5670] dark:fill-[#7D7696]',
      'fill-[#5B5670] dark:fill-[#5A5470]',
    ];

    return (
      <svg
        width="56"
        height="44"
        viewBox="0 0 56 44"
        fill="none"
        aria-hidden="true"
      >
        {tiles.map((cls, idx) => {
          const row = Math.floor(idx / 4);
          const col = idx % 4;
          return (
            <rect
              key={idx}
              x={2 + col * 13.5}
              y={2 + row * 13.5}
              width="11"
              height="11"
              rx="2.6"
              className={cls}
            />
          );
        })}
      </svg>
    );
  }

  if (mode === 'word-hunter') {
    // Magnifying glass framing letter A with purple handle
    return (
      <svg
        width="52"
        height="48"
        viewBox="0 0 52 48"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M34.5 31.5L43.5 40.5"
          stroke="#7540D9"
          className="dark:stroke-[#A78BFA]"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <circle
          cx="23.5"
          cy="21"
          r="15.5"
          className="stroke-[#1E1A33] dark:stroke-[#F2EFFA] fill-[#FFFFFF] dark:fill-[#221F32]"
          strokeWidth="3.6"
        />
        <text
          x="23.5"
          y="27"
          textAnchor="middle"
          className="fill-[#1E1A33] dark:fill-[#F5F4FA] font-bold"
          style={{ fontSize: '18px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          A
        </text>
      </svg>
    );
  }

  // Word Shuffle: three tilted letter tiles A, B, C
  return (
    <svg
      width="74"
      height="46"
      viewBox="0 0 74 46"
      fill="none"
      aria-hidden="true"
    >
      {/* Tile A (left, tilted) */}
      <g transform="rotate(-11 16 26)">
        <rect
          x="5"
          y="14"
          width="22"
          height="24"
          rx="5.5"
          className="fill-[#DFD8F7] dark:fill-[#685D8C]"
        />
        <text
          x="16"
          y="31.5"
          textAnchor="middle"
          className="fill-[#1A162D] dark:fill-[#F5F4FA] font-bold"
          style={{ fontSize: '14.5px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          A
        </text>
      </g>

      {/* Tile C (right, tilted) */}
      <g transform="rotate(10 58 26)">
        <rect
          x="47"
          y="14"
          width="22"
          height="24"
          rx="5.5"
          className="fill-[#E7E2FA] dark:fill-[#5E5480]"
        />
        <text
          x="58"
          y="31.5"
          textAnchor="middle"
          className="fill-[#1A162D] dark:fill-[#F5F4FA] font-bold"
          style={{ fontSize: '14.5px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          C
        </text>
      </g>

      {/* Tile B (center, elevated Royal Purple) */}
      <g>
        <rect
          x="25"
          y="6"
          width="24"
          height="26"
          rx="6"
          className="fill-[#7540D9] dark:fill-[#8B5CF6]"
        />
        <text
          x="37"
          y="24.5"
          textAnchor="middle"
          fill="#FFFFFF"
          className="font-bold"
          style={{ fontSize: '15.5px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          B
        </text>
      </g>
    </svg>
  );
}

function FloatingTile({
  letter,
  rotation,
  size = 'md',
  sparkPosition,
}: {
  letter: string;
  rotation: string;
  size?: 'md' | 'sm';
  sparkPosition?: 'top-right' | 'right';
}) {
  const dim = size === 'md' ? 'w-14 h-14 text-2xl' : 'w-12 h-12 text-xl';

  return (
    <div className="relative inline-flex items-center justify-center">
      <div
        className={`${dim} ${rotation} rounded-2xl flex items-center justify-center font-extrabold tracking-tight bg-[#F3EFFC] dark:bg-[#232032] border border-[#DDD4F6] dark:border-[#393354] text-[#4C249C] dark:text-[#F5F4FA] shadow-[0_12px_24px_-10px_rgba(117,64,217,0.22)] dark:shadow-[0_14px_26px_-8px_rgba(0,0,0,0.6)]`}
      >
        {letter}
      </div>

      {sparkPosition === 'top-right' && (
        <svg
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          className="absolute -top-3 -right-5 text-[#906DF2] dark:text-[#A78BFA]"
        >
          <path d="M4 10L7 3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M9 12L16 8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M10 16L16 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )}

      {sparkPosition === 'right' && (
        <svg
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          className="absolute -top-4 -right-5 text-[#906DF2] dark:text-[#A78BFA]"
        >
          <path d="M5 10L8 3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M10 13L17 9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M11 17L17 16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}

export function HomeDashboard({
  stats,
  onSelectGame,
  onOpenCredit,
}: HomeDashboardProps) {
  const holdTimerRef = useRef<number | null>(null);
  const holdStartRef = useRef<{ x: number; y: number } | null>(null);

  const clearHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    holdStartRef.current = null;
  };

  useEffect(() => {
    return () => clearHold();
  }, []);

  const handleTitlePointerDown = (e: React.PointerEvent<HTMLHeadingElement>) => {
    if (e.pointerType === 'mouse') return;
    clearHold();
    holdStartRef.current = { x: e.clientX, y: e.clientY };
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      onOpenCredit();
    }, 3000);
  };

  const handleTitlePointerMove = (e: React.PointerEvent<HTMLHeadingElement>) => {
    if (!holdStartRef.current) return;
    const dx = Math.abs(e.clientX - holdStartRef.current.x);
    const dy = Math.abs(e.clientY - holdStartRef.current.y);
    if (dx > 14 || dy > 14) {
      clearHold();
    }
  };

  return (
    <div className="relative w-full max-w-6xl mx-auto flex flex-col items-center justify-center py-4 sm:py-8 animate-fade-up">
      {/* Brand Masthead with Flanking Hairlines */}
      <div className="w-full max-w-4xl flex flex-col items-center text-center mb-10 sm:mb-12">
        <div className="flex items-center justify-center gap-5 sm:gap-8 w-full">
          <span
            aria-hidden="true"
            className="hidden sm:block h-px flex-1 max-w-[140px] bg-[#D9D2EF] dark:bg-[#332D4A]"
          />
          <h1
            onPointerDown={handleTitlePointerDown}
            onPointerMove={handleTitlePointerMove}
            onPointerUp={clearHold}
            onPointerCancel={clearHold}
            onPointerLeave={clearHold}
            onContextMenu={(e) => e.preventDefault()}
            className="inline-flex items-center gap-1.5 text-4xl sm:text-5xl font-extrabold tracking-[0.06em] text-[#171429] dark:text-[#F5F4FA] leading-none select-none"
          >
            <VervixVMark
              hero
              className="w-10 h-8 sm:w-12 sm:h-10 -mr-0.5 shrink-0"
            />
            <span>ERVIX</span>
          </h1>
          <span
            aria-hidden="true"
            className="hidden sm:block h-px flex-1 max-w-[140px] bg-[#D9D2EF] dark:bg-[#332D4A]"
          />
        </div>

        <p className="mt-3 text-sm sm:text-base font-medium tracking-[0.12em] text-[#5E5975] dark:text-[#B9B3CE] text-balance">
          The Art of Word Play
        </p>
      </div>

      {/* Center Stage with Optional Floating Side Tiles on XL Desktop */}
      <div className="relative w-full flex items-center justify-center">
        {/* Left Decorative Floating Tiles (desktop xl+ only) */}
        <div
          aria-hidden="true"
          className="hidden xl:flex flex-col items-center gap-8 pointer-events-none select-none absolute left-1 top-6"
        >
          <FloatingTile
            letter="W"
            rotation="-rotate-12"
            size="md"
            sparkPosition="top-right"
          />
          <div className="-ml-4">
            <FloatingTile letter="R" rotation="-rotate-12" size="sm" />
          </div>
        </div>

        {/* Three Main Game Cards */}
        <section
          aria-label="Game Modes"
          className="relative z-10 w-full max-w-sm md:max-w-[880px] 2xl:max-w-[940px] grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6"
        >
          {GAME_MODES.map((mode) => {
            const modeStats = stats[mode.id];
            return (
              <article
                key={mode.id}
                className="group relative overflow-hidden flex flex-col items-center justify-between text-center bg-[#FFFFFF] dark:bg-[#1C1A29] border border-[#E3DCF5] dark:border-[#342E4C] hover:border-[#A78BFA] dark:hover:border-[#A78BFA]/70 rounded-[24px] px-6 py-6 md:px-5 lg:px-7 sm:py-8 vervix-card transition-all duration-150"
              >
                {/* Top-Right Soft Lavender Corner Accent */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 110 110"
                  fill="none"
                  className="pointer-events-none absolute top-0 right-0 w-24 h-24"
                >
                  <path
                    d="M36 0H110V86C74 62 50 36 36 0Z"
                    className="fill-[#A78BFA]/35 dark:fill-[#7540D9]/22"
                  />
                  <path
                    d="M66 0H110V56C90 42 75 24 66 0Z"
                    className="fill-[#7540D9]/22 dark:fill-[#A78BFA]/18"
                  />
                </svg>

                <div className="relative z-10 flex flex-col items-center w-full">
                  <div className="h-14 flex items-center justify-center mb-4">
                    <GameCardIcon mode={mode.id} />
                  </div>

                  <h2 className="text-xl font-bold tracking-tight text-[#171429] dark:text-[#F5F4FA]">
                    {mode.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#5E5975] dark:text-[#B1ABC6] leading-relaxed">
                    {mode.description}
                  </p>

                  {modeStats.bestScore > 0 && (
                    <p className="mt-3 text-xs text-[#6B6485] dark:text-[#A8A1C0]">
                      Best{' '}
                      <span className="font-mono-num font-semibold text-[#7540D9] dark:text-[#A78BFA]">
                        {modeStats.bestScore}
                      </span>
                    </p>
                  )}
                </div>

                <div className="relative z-10 w-full mt-6">
                  <button
                    type="button"
                    onClick={() => onSelectGame(mode.id)}
                    className="w-full h-11 px-5 rounded-full vervix-btn-primary text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7540D9]"
                  >
                    <span>Play</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        {/* Right Decorative Floating Tiles (desktop xl+ only) */}
        <div
          aria-hidden="true"
          className="hidden xl:flex flex-col items-center gap-8 pointer-events-none select-none absolute right-1 top-6"
        >
          <FloatingTile letter="V" rotation="rotate-12" size="md" />
          <div className="ml-4">
            <FloatingTile
              letter="X"
              rotation="-rotate-12"
              size="sm"
              sparkPosition="right"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
