type SoundKind = 'tap' | 'correct' | 'error' | 'win' | 'hint';

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

export function setSoundPreference(enabled: boolean): void {
  soundEnabled = enabled;
}

function getContext(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSound(kind: SoundKind): void {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freq: number,
    startOffset: number,
    duration: number,
    gainPeak: number,
    type: OscillatorType = 'sine'
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  switch (kind) {
    case 'tap':
      playTone(520, 0, 0.045, 0.03, 'triangle');
      break;
    case 'hint':
      playTone(620, 0, 0.09, 0.04, 'sine');
      playTone(780, 0.07, 0.12, 0.035, 'sine');
      break;
    case 'correct':
      playTone(523.25, 0, 0.1, 0.045, 'sine');
      playTone(659.25, 0.08, 0.14, 0.045, 'sine');
      break;
    case 'error':
      playTone(230, 0, 0.11, 0.04, 'triangle');
      playTone(195, 0.09, 0.12, 0.035, 'triangle');
      break;
    case 'win':
      playTone(523.25, 0, 0.11, 0.045, 'sine');
      playTone(659.25, 0.09, 0.11, 0.045, 'sine');
      playTone(783.99, 0.18, 0.22, 0.05, 'sine');
      break;
  }
}
