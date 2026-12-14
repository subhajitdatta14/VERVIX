import { useEffect, useRef } from 'react';

interface CreditCardProps {
  onClose: () => void;
}

const HOLD_MS = 3000;

export function CreditCard({ onClose }: CreditCardProps) {
  const timerRef = useRef<number | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);

  const clearHold = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    startPosRef.current = null;
  };

  useEffect(() => {
    return () => clearHold();
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') return;
    clearHold();
    startPosRef.current = { x: e.clientX, y: e.clientY };
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onClose();
    }, HOLD_MS);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!startPosRef.current) return;
    const dx = Math.abs(e.clientX - startPosRef.current.x);
    const dy = Math.abs(e.clientY - startPosRef.current.y);
    if (dx > 14 || dy > 14) {
      clearHold();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Created by Subhajit Datta 14th December 2026"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111019]/45 px-4 animate-fade-up"
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={clearHold}
        onPointerCancel={clearHold}
        onPointerLeave={clearHold}
        onContextMenu={(e) => e.preventDefault()}
        className="w-full max-w-sm bg-[#FFFFFF] dark:bg-[#1C1A29] border border-[#E3DCF5] dark:border-[#342E4C] rounded-[24px] px-7 py-8 text-center vervix-card select-none touch-none"
      >
        <p className="text-base sm:text-lg font-semibold tracking-tight text-[#171429] dark:text-[#F5F4FA] leading-relaxed">
          Created by Subhajit Datta 14th December 2026
        </p>
      </div>
    </div>
  );
}
