import { useState, useCallback } from 'react';
import type { WrongAnswer } from '../types';

const STORAGE_KEY = 'wrong-answers';

function loadWrongList(): WrongAnswer[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveWrongList(list: WrongAnswer[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

export function useWrongList() {
  const [wrongList, setWrongList] = useState<WrongAnswer[]>(loadWrongList);

  const addWrong = useCallback((item: Omit<WrongAnswer, 'wrongCount' | 'firstWrongDate' | 'lastWrongDate'>) => {
    setWrongList(prev => {
      const today = getToday();
      const idx = prev.findIndex(
        w => w.id === item.id && w.type === item.type
      );
      if (idx >= 0) {
        // Already in wrong list, increment count
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          wrongCount: next[idx].wrongCount + 1,
          lastWrongDate: today,
          userAnswer: item.userAnswer,
        };
        saveWrongList(next);
        return next;
      }
      const entry: WrongAnswer = {
        ...item,
        wrongCount: 1,
        firstWrongDate: today,
        lastWrongDate: today,
      };
      const next = [...prev, entry];
      saveWrongList(next);
      return next;
    });
  }, []);

  const removeWrong = useCallback((id: number, type: 'word' | 'sentence') => {
    setWrongList(prev => {
      const next = prev.filter(w => !(w.id === id && w.type === type));
      saveWrongList(next);
      return next;
    });
  }, []);

  const clearWrongList = useCallback(() => {
    setWrongList([]);
    saveWrongList([]);
  }, []);

  return { wrongList, addWrong, removeWrong, clearWrongList };
}
