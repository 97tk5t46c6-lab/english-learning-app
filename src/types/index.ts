export type Mode = 'sentence' | 'word';

export type Tab = 'learn' | 'ranking' | 'wrong';

export type Level = 'beginner' | 'children' | 'elementary' | 'intermediate';

export const LEVEL_LABELS: Record<Level, string> = {
  beginner: '启蒙英语',
  children: '少儿英语',
  elementary: '初级英语',
  intermediate: '中级英语',
};

export interface SentenceItem {
  chinese: string;
  english: string[];
  source: string;
  level: Level;
}

export interface WordItem {
  chinese: string;
  english: string;
  level: Level;
}

export type ResultStatus = 'pending' | 'correct' | 'wrong';

export interface Progress {
  streak: number;
  lastStudyDate: string;
  passedCount: number;
  passedWords: number;
  passedSentences: number;
  completedIds: number[];
}

// Wrong answer collection
export interface WrongAnswer {
  id: number;          // original item id
  type: 'word' | 'sentence';
  chinese: string;
  english: string;     // for word: the word; for sentence: joined english
  userAnswer: string;  // what user typed
  source?: string;     // for sentences
  level: Level;
  wrongCount: number;  // how many times got wrong
  firstWrongDate: string;
  lastWrongDate: string;
}
