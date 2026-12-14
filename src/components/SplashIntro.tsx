import { useEffect, useRef } from 'react';

interface SplashIntroProps {
  onFinish: () => void;
}

export function SplashIntro({ onFinish }: SplashIntroProps) {
  const finishedRef = useRef(false);

  const complete = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish();
  };

  useEffect(() => {
    const fallbackTimer = window.setTimeout(complete, 1950);
    return () => window.clearTimeout(fallbackTimer);
  }, []);

  return (
    <div
      aria-label="VERVIX"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) {
          complete();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#F7F6FC] dark:bg-[#111019] animate-splash-overlay"
    >
      <div className="relative w-40 h-32 sm:w-52 sm:h-44 animate-splash-v-container">
        {/* Layer 1: Left arm of V */}
        <svg
          viewBox="0 0 44 36"
          fill="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full animate-splash-v-left"
        >
          <path
            d="M3 2H11.5L22 25.5L17.8 34H15.2L3 2Z"
            className="fill-[#171429] dark:fill-[#F5F4FA]"
          />
        </svg>

        {/* Layer 2: Lower-right Royal Purple segment */}
        <svg
          viewBox="0 0 44 36"
          fill="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full animate-splash-v-mid"
        >
          <path
            d="M17.8 34L22 25.5L26.8 14.5H35.3L26.2 34H17.8Z"
            fill="#7540D9"
          />
        </svg>

        {/* Layer 3: Upper-right Soft Lavender accent segment */}
        <svg
          viewBox="0 0 44 36"
          fill="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full animate-splash-v-top"
        >
          <path
            d="M27.9 12L32.5 2H41L36.4 12H27.9Z"
            fill="#A78BFA"
          />
        </svg>
      </div>
    </div>
  );
}
