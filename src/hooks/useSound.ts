import { useCallback } from 'react';

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  return audioCtx;
}

function playTone(freq: number, startTime: number, duration: number, ctx: AudioContext) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.3, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

export function useSound() {
  const correct = useCallback(() => {
    try {
      const ctx = getCtx();
      const now = ctx.currentTime;
      // Ascending major triad: C5 → E5 → G5
      playTone(523.25, now, 0.2, ctx);       // C5
      playTone(659.25, now + 0.12, 0.2, ctx); // E5
      playTone(783.99, now + 0.24, 0.3, ctx); // G5
    } catch { /* audio not available */ }
  }, []);

  const wrong = useCallback(() => {
    try {
      const ctx = getCtx();
      const now = ctx.currentTime;
      // Descending: E5 → C5 (minor third down)
      playTone(659.25, now, 0.2, ctx);       // E5
      playTone(523.25, now + 0.15, 0.25, ctx); // C5
    } catch { /* audio not available */ }
  }, []);

  return { correct, wrong };
}
