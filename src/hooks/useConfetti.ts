import { useCallback } from 'react';
import confetti from 'canvas-confetti';

export function useConfetti() {
  const fire = useCallback(() => {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#4ade80', '#22c55e', '#16a34a', '#facc15', '#f59e0b'],
    });
    setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 100,
        origin: { y: 0.5, x: 0.3 },
        colors: ['#4ade80', '#22c55e', '#16a34a', '#facc15', '#f59e0b'],
      });
    }, 200);
    setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 100,
        origin: { y: 0.5, x: 0.7 },
        colors: ['#4ade80', '#22c55e', '#16a34a', '#facc15', '#f59e0b'],
      });
    }, 400);
  }, []);

  return { fire };
}
