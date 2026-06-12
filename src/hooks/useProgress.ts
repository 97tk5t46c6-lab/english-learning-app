import { useState, useEffect, useCallback } from 'react';
import type { Progress } from '../types';

const defaultProgress: Progress = {
  streak: 0,
  lastStudyDate: '',
  passedCount: 0,
  passedWords: 0,
  passedSentences: 0,
  completedIds: [],
};

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function getYesterday(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
}

function loadProgress(userId: string): Progress {
  try {
    const raw = localStorage.getItem(`progress-${userId}`);
    if (!raw) return { ...defaultProgress };
    return JSON.parse(raw);
  } catch {
    return { ...defaultProgress };
  }
}

function saveProgress(userId: string, p: Progress) {
  localStorage.setItem(`progress-${userId}`, JSON.stringify(p));
}

export function useProgress(userId: string) {
  const [progress, setProgress] = useState<Progress>(() => loadProgress(userId));

  // Reload when user switches
  useEffect(() => {
    setProgress(loadProgress(userId));
  }, [userId]);

  // Update streak on mount per user
  useEffect(() => {
    const today = getToday();
    setProgress(prev => {
      if (prev.lastStudyDate === today) return prev;
      let newStreak: number;
      if (prev.lastStudyDate === getYesterday()) {
        newStreak = prev.streak + 1;
      } else if (prev.lastStudyDate === '') {
        newStreak = 1;
      } else {
        newStreak = 1;
      }
      const updated = { ...prev, streak: newStreak, lastStudyDate: today };
      saveProgress(userId, updated);
      return updated;
    });
  }, [userId]);

  const addPassedWord = useCallback((id: number) => {
    setProgress(prev => {
      if (prev.completedIds.includes(id)) return prev;
      const updated = {
        ...prev,
        passedCount: prev.passedCount + 1,
        passedWords: prev.passedWords + 1,
        completedIds: [...prev.completedIds, id],
      };
      saveProgress(userId, updated);
      return updated;
    });
  }, [userId]);

  const addPassedSentence = useCallback((id: number) => {
    setProgress(prev => {
      if (prev.completedIds.includes(id)) return prev;
      const updated = {
        ...prev,
        passedCount: prev.passedCount + 1,
        passedSentences: prev.passedSentences + 1,
        completedIds: [...prev.completedIds, id],
      };
      saveProgress(userId, updated);
      return updated;
    });
  }, [userId]);

  return {
    progress,
    addPassedWord,
    addPassedSentence,
  };
}
