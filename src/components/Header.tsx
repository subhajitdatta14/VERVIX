import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Moon, Settings, Sun, Volume2, VolumeX } from 'lucide-react';
import type { AppScreen, ThemeMode } from '../types/game';

interface HeaderProps {
  screen: AppScreen;
  theme: ThemeMode;
  soundEnabled: boolean;
  hasSavedStats: boolean;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onResetStats: () => void;
  onNavigateHome: () => void;
  onNavigateBack: () => void;
  onOpenCredit: () => void;
}

export function VervixVMark({
  className = 'w-6 h-5',
  hero = false,
}: {
  className?: string;
  hero?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 44 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Left arm of V */}
      <path
        d="M3 2H11.5L22 25.5L17.8 34H15.2L3 2Z"
        className={
          hero
            ? 'fill-[#171429] dark:fill-[#F5F4FA]'
            : 'fill-[#7540D9] dark:fill-[#A78BFA]'
        }
      />
      {/* Lower-right Royal Purple segment */}
      <path
        d="M17.8 34L22 25.5L26.8 14.5H35.3L26.2 34H17.8Z"
        fill="#7540D9"
      />
      {/* Upper-right Soft Lavender accent segment */}
      <path
        d="M27.9 12L32.5 2H41L36.4 12H27.9Z"
        fill="#A78BFA"
      />
    </svg>
  );
}

export function Header({
  screen,
  theme,
  soundEnabled,
  hasSavedStats,
  onToggleTheme,
  onToggleSound,
  onResetStats,
  onNavigateHome,
  onNavigateBack,
  onOpenCredit,
}: HeaderProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const holdStartRef = useRef<{ x: number; y: number } | null>(null);
  const holdTriggeredRef = useRef(false);

  const clearBrandHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    holdStartRef.current = null;
  };

  useEffect(() => {
    return () => clearBrandHold();
  }, []);

  const handleBrandPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse') return;
    clearBrandHold();
    holdTriggeredRef.current = false;
    holdStartRef.current = { x: e.clientX, y: e.clientY };
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      holdTriggeredRef.current = true;
      onOpenCredit();
    }, 3000);
  };

  const handleBrandPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!holdStartRef.current) return;
    const dx = Math.abs(e.clientX - holdStartRef.current.x);
    const dy = Math.abs(e.clientY - holdStartRef.current.y);
    if (dx > 14 || dy > 14) {
      clearBrandHold();
    }
  };

  const handleBrandClick = () => {
    if (holdTriggeredRef.current) {
      holdTriggeredRef.current = false;
      return;
    }
    onNavigateHome();
  };

  useEffect(() => {
    if (!settingsOpen) {
      setConfirmReset(false);
      return;
    }
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [settingsOpen]);

  return (
    <header className="relative z-20 w-full">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Contextual Back + Brand Wordmark */}
        <div className="flex items-center gap-2.5 min-w-0">
          {screen !== 'home' && (
            <button
              type="button"
              onClick={onNavigateBack}
              aria-label="Go back"
              className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#5E5975] dark:text-[#B1ABC6] hover:text-[#171429] dark:hover:text-[#F5F4FA] hover:bg-[#EFEBF9] dark:hover:bg-[#242133] transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handleBrandClick}
            onPointerDown={handleBrandPointerDown}
            onPointerMove={handleBrandPointerMove}
            onPointerUp={clearBrandHold}
            onPointerCancel={clearBrandHold}
            onPointerLeave={clearBrandHold}
            onContextMenu={(e) => e.preventDefault()}
            className="inline-flex items-center gap-2 text-[#171429] dark:text-[#F5F4FA] hover:opacity-85 transition-opacity cursor-pointer whitespace-nowrap shrink-0 select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7540D9] rounded-md"
            aria-label="VERVIX Home"
          >
            <VervixVMark className="w-6 h-5 shrink-0" />
            <span className="text-[16px] font-extrabold tracking-[0.14em]">
              VERVIX
            </span>
          </button>
        </div>

        {/* Right: Segmented Sun/Moon Theme Switch + Settings Gear */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            role="switch"
            aria-checked={theme === 'dark'}
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center p-1 rounded-full bg-[#FFFFFF]/90 dark:bg-[#191725]/95 border border-[#DFD8F2] dark:border-[#393354] shadow-xs cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7540D9]"
          >
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors duration-150 ${
                theme === 'light'
                  ? 'bg-[#7540D9] text-white shadow-xs'
                  : 'text-[#EAE6F7] hover:text-white'
              }`}
            >
              <Sun className="w-4 h-4" />
            </span>
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors duration-150 ${
                theme === 'dark'
                  ? 'bg-[#7540D9] text-white shadow-xs'
                  : 'text-[#8C84A8] hover:text-[#171429]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
            </span>
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              aria-label="Settings"
              aria-expanded={settingsOpen}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                settingsOpen
                  ? 'bg-[#EFEBF9] dark:bg-[#262238] text-[#7540D9] dark:text-[#A78BFA]'
                  : 'text-[#171429] dark:text-[#F5F4FA] hover:bg-[#EFEBF9] dark:hover:bg-[#242133]'
              }`}
            >
              <Settings className="w-[19px] h-[19px]" />
            </button>

            {settingsOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-[#FFFFFF] dark:bg-[#1C1A29] border border-[#E3DCF5] dark:border-[#342E4C] vervix-card p-3 z-50 animate-fade-up">
                <div className="text-xs font-medium text-[#5E5975] dark:text-[#B1ABC6] pb-2 mb-2 border-b border-[#E3DCF5] dark:border-[#312C45]">
                  Preferences
                </div>

                <button
                  type="button"
                  onClick={onToggleSound}
                  className="w-full flex items-center justify-between py-2 px-2.5 rounded-xl text-sm text-[#171429] dark:text-[#F5F4FA] hover:bg-[#F5F2FC] dark:hover:bg-[#262238] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-[#7540D9] dark:text-[#A78BFA]" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-[#5E5975] dark:text-[#B1ABC6]" />
                    )}
                    <span>Sound Feedback</span>
                  </span>
                  <span className="text-xs font-medium text-[#5E5975] dark:text-[#B1ABC6]">
                    {soundEnabled ? 'On' : 'Off'}
                  </span>
                </button>

                {hasSavedStats && (
                  <div className="pt-2 mt-2 border-t border-[#E3DCF5] dark:border-[#312C45]">
                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="w-full text-left py-2 px-2.5 rounded-xl text-xs text-[#5E5975] dark:text-[#B1ABC6] hover:text-[#171429] dark:hover:text-[#F5F4FA] hover:bg-[#F5F2FC] dark:hover:bg-[#262238] transition-colors cursor-pointer"
                      >
                        Reset Local Scores
                      </button>
                    ) : (
                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
                        <span className="text-xs text-[#5E5975] dark:text-[#B1ABC6]">
                          Clear scores?
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmReset(false)}
                            className="text-xs text-[#5E5975] dark:text-[#B1ABC6] hover:text-[#171429] dark:hover:text-[#F5F4FA] cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onResetStats();
                              setConfirmReset(false);
                              setSettingsOpen(false);
                            }}
                            className="text-xs font-semibold text-[#C24157] dark:text-[#F28B9C] cursor-pointer"
                          >
                            Confirm
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
