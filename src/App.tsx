import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AppScreen,
  Difficulty,
  GameMode,
  GameResult,
  StoredStats,
  ThemeMode,
} from './types/game';
import {
  clearStats,
  loadSoundEnabled,
  loadStats,
  loadTheme,
  recordGameOutcome,
  saveSoundEnabled,
  saveTheme,
} from './utils/storage';
import { playSound, setSoundPreference } from './utils/sound';
import { Header } from './components/Header';
import { HomeDashboard } from './components/HomeDashboard';
import { DifficultySelector } from './components/DifficultySelector';
import { ResultScreen } from './components/ResultScreen';
import { WordQuestGame } from './components/games/WordQuestGame';
import { WordHunterGame } from './components/games/WordHunterGame';
import { WordShuffleGame } from './components/games/WordShuffleGame';
import { SplashIntro } from './components/SplashIntro';
import { CreditCard } from './components/CreditCard';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    loadSoundEnabled()
  );
  const [stats, setStats] = useState<StoredStats>(() => loadStats());

  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [showCreditCard, setShowCreditCard] = useState<boolean>(false);
  const [screen, setScreen] = useState<AppScreen>('home');
  const [activeGame, setActiveGame] = useState<GameMode>('word-quest');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [roundKey, setRoundKey] = useState<number>(1);
  const [lastResult, setLastResult] = useState<GameResult | null>(null);

  // Session history refs to prevent repeated words across consecutive rounds
  const usedQuestWordsRef = useRef<Record<Difficulty, Set<string>>>({
    easy: new Set(),
    medium: new Set(),
    hard: new Set(),
  });
  const usedHunterWordsRef = useRef<Record<Difficulty, Set<string>>>({
    easy: new Set(),
    medium: new Set(),
    hard: new Set(),
  });
  const usedShuffleWordsRef = useRef<Record<Difficulty, Set<string>>>({
    easy: new Set(),
    medium: new Set(),
    hard: new Set(),
  });
  const lastShuffleWordRef = useRef<string | undefined>(undefined);

  // Sync theme to document root & localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Sync sound preference
  useEffect(() => {
    setSoundPreference(soundEnabled);
    saveSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  // PC/Laptop keyboard shortcuts: Shift+S to open credit card, Shift+D to close
  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if (!e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === 's' || e.code === 'KeyS') {
        e.preventDefault();
        e.stopPropagation();
        setShowCreditCard(true);
      } else if (key === 'd' || e.code === 'KeyD') {
        e.preventDefault();
        e.stopPropagation();
        setShowCreditCard(false);
      }
    };
    window.addEventListener('keydown', handleShortcut, true);
    return () => window.removeEventListener('keydown', handleShortcut, true);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    playSound('tap');
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const handleResetStats = useCallback(() => {
    setStats(clearStats());
  }, []);

  const handleSelectGame = useCallback((game: GameMode) => {
    setActiveGame(game);
    setScreen('difficulty');
    playSound('tap');
  }, []);

  const handleStartGame = useCallback(() => {
    setRoundKey((k) => k + 1);
    setLastResult(null);
    setScreen('playing');
    playSound('tap');
  }, []);

  const handleGameComplete = useCallback((result: GameResult) => {
    const won = result.status === 'won' || result.status === 'completed';
    const { stats: updatedStats, isNewBest } = recordGameOutcome(
      result.game,
      won,
      result.score
    );
    setStats(updatedStats);
    setLastResult({ ...result, isNewBest });
    setScreen('result');
  }, []);

  const handlePlayAgain = useCallback(() => {
    setRoundKey((k) => k + 1);
    setLastResult(null);
    setScreen('playing');
    playSound('tap');
  }, []);

  const handleNavigateHome = useCallback(() => {
    setScreen('home');
    playSound('tap');
  }, []);

  const handleNavigateBack = useCallback(() => {
    if (screen === 'playing' || screen === 'result') {
      setScreen('difficulty');
    } else {
      setScreen('home');
    }
    playSound('tap');
  }, [screen]);

  const hasSavedStats =
    stats['word-quest'].played > 0 ||
    stats['word-hunter'].played > 0 ||
    stats['word-shuffle'].played > 0;

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleOpenCredit = useCallback(() => {
    setShowCreditCard(true);
  }, []);

  const handleCloseCredit = useCallback(() => {
    setShowCreditCard(false);
  }, []);

  return (
    <div className="relative min-h-dvh flex flex-col overflow-x-hidden bg-[#F7F6FC] dark:bg-[#111019] text-[#171429] dark:text-[#F5F4FA]">
      {showSplash && <SplashIntro onFinish={handleSplashFinish} />}
      {showCreditCard && <CreditCard onClose={handleCloseCredit} />}
      {/* Subtle Ambient Corner Curves (Light & Dark Mode) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        {/* Top-left soft lavender wave */}
        <svg
          viewBox="0 0 420 260"
          fill="none"
          className="absolute top-0 left-0 w-[260px] sm:w-[380px] h-auto"
        >
          <path
            d="M0 0H400C340 120 200 185 0 230V0Z"
            className="fill-[#EAE3FA]/80 dark:fill-[#2A1D4D]/55"
          />
        </svg>

        {/* Top-right soft lavender wave */}
        <svg
          viewBox="0 0 420 260"
          fill="none"
          className="absolute top-0 right-0 w-[240px] sm:w-[360px] h-auto"
        >
          <path
            d="M20 0H420V220C240 175 110 115 20 0Z"
            className="fill-[#EAE3FA]/75 dark:fill-[#261B44]/45"
          />
        </svg>

        {/* Bottom-left curved purple accent */}
        <svg
          viewBox="0 0 320 220"
          fill="none"
          className="absolute bottom-0 left-0 w-[180px] sm:w-[260px] h-auto"
        >
          <path
            d="M0 30C120 45 225 115 280 220H0V30Z"
            className="fill-[#8F6AF0]/45 dark:fill-[#542BA8]/40"
          />
        </svg>

        {/* Bottom-right curved purple accent */}
        <svg
          viewBox="0 0 340 220"
          fill="none"
          className="absolute bottom-0 right-0 w-[190px] sm:w-[280px] h-auto"
        >
          <path
            d="M40 220C105 110 210 45 340 25V220H40Z"
            className="fill-[#8F6AF0]/45 dark:fill-[#542BA8]/40"
          />
        </svg>
      </div>

      <Header
        screen={screen}
        theme={theme}
        soundEnabled={soundEnabled}
        hasSavedStats={hasSavedStats}
        onToggleTheme={handleToggleTheme}
        onToggleSound={handleToggleSound}
        onResetStats={handleResetStats}
        onNavigateHome={handleNavigateHome}
        onNavigateBack={handleNavigateBack}
        onOpenCredit={handleOpenCredit}
      />

      <main className="relative z-10 flex-1 w-full px-4 sm:px-6 py-5 sm:py-8 flex flex-col justify-center">
        {screen === 'home' && (
          <HomeDashboard
            stats={stats}
            onSelectGame={handleSelectGame}
            onOpenCredit={handleOpenCredit}
          />
        )}

        {screen === 'difficulty' && (
          <DifficultySelector
            game={activeGame}
            selectedDifficulty={difficulty}
            onSelectDifficulty={setDifficulty}
            onStart={handleStartGame}
            onBack={handleNavigateHome}
          />
        )}

        {screen === 'playing' && activeGame === 'word-quest' && (
          <WordQuestGame
            key={`quest-${difficulty}-${roundKey}`}
            difficulty={difficulty}
            usedWords={usedQuestWordsRef.current[difficulty]}
            onComplete={handleGameComplete}
            onBackToGames={handleNavigateHome}
          />
        )}

        {screen === 'playing' && activeGame === 'word-hunter' && (
          <WordHunterGame
            key={`hunter-${difficulty}-${roundKey}`}
            difficulty={difficulty}
            recentWords={usedHunterWordsRef.current[difficulty]}
            onComplete={handleGameComplete}
            onBackToGames={handleNavigateHome}
          />
        )}

        {screen === 'playing' && activeGame === 'word-shuffle' && (
          <WordShuffleGame
            key={`shuffle-${difficulty}-${roundKey}`}
            difficulty={difficulty}
            usedWords={usedShuffleWordsRef.current[difficulty]}
            lastWordRef={lastShuffleWordRef}
            onComplete={handleGameComplete}
            onBackToGames={handleNavigateHome}
          />
        )}

        {screen === 'result' && lastResult && (
          <ResultScreen
            result={lastResult}
            onPlayAgain={handlePlayAgain}
            onChangeDifficulty={() => setScreen('difficulty')}
            onReturnHome={handleNavigateHome}
          />
        )}
      </main>
    </div>
  );
}
