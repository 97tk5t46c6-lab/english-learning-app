import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Level, SentenceItem, ResultStatus, WrongAnswer } from '../types';
import { sentences } from '../data/sentences';
import { useSpeech } from '../hooks/useSpeech';
import { useConfetti } from '../hooks/useConfetti';
import { useSound } from '../hooks/useSound';
import WordInput from './WordInput';
import PlayButton from './PlayButton';

function loadIds(key: string): number[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

interface SentenceModeProps {
  level: Level;
  userId: string;
  onPass: (id: number) => void;
  onWrong: (item: Omit<WrongAnswer, 'wrongCount' | 'firstWrongDate' | 'lastWrongDate'>) => void;
}

function getRandomSentence(levelSentences: { item: SentenceItem; id: number }[], excludeIds: number[]): { item: SentenceItem; id: number } {
  const available = levelSentences.filter(s => !excludeIds.includes(s.id));
  if (available.length === 0) {
    return levelSentences[Math.floor(Math.random() * levelSentences.length)];
  }
  return available[Math.floor(Math.random() * available.length)];
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
} as const;

const wordVariant = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 20 } },
};

const buttonTap = { scale: 0.94 };

export default function SentenceMode({ level, userId, onPass, onWrong }: SentenceModeProps) {
  const storageKey = `sentence-progress-${userId}`;
  const levelSentences = useMemo(
    () => sentences
      .map((s, i) => ({ item: s, id: i }))
      .filter(s => s.item.level === level),
    [level]
  );
  const [current, setCurrent] = useState(() => {
    const excludeIds = loadIds(storageKey);
    return getRandomSentence(levelSentences, excludeIds);
  });
  const [inputs, setInputs] = useState<string[]>(() => current.item.english.map(() => ''));
  const [results, setResults] = useState<ResultStatus[]>(() => current.item.english.map(() => 'pending'));
  const [confirmed, setConfirmed] = useState(false);
  const [allCorrect, setAllCorrect] = useState(false);
  const [questionKey, setQuestionKey] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const inputsRef = useRef<string[]>(inputs);
  const confirmedRef = useRef(false);
  const { speak, status } = useSpeech();
  const { fire } = useConfetti();
  const { correct: playCorrect, wrong: playWrong } = useSound();

  useEffect(() => {
    inputsRef.current = inputs;
  }, [inputs]);

  useEffect(() => {
    confirmedRef.current = confirmed;
  }, [confirmed]);

  useEffect(() => {
    const initial = current.item.english.map(() => '');
    setInputs(initial);
    inputsRef.current = initial;
    setResults(current.item.english.map(() => 'pending'));
    setConfirmed(false);
    confirmedRef.current = false;
    setAllCorrect(false);
    setQuestionKey(prev => prev + 1);
    inputRefs.current = current.item.english.map(() => null);
    setTimeout(() => inputRefs.current[0]?.focus(), 200);
  }, [current]);

  useEffect(() => {
    const excludeIds = loadIds(storageKey);
    const next = getRandomSentence(levelSentences, excludeIds);
    setCurrent(next);
  }, [level, levelSentences, storageKey]);

  const handleChange = useCallback((index: number, value: string) => {
    setInputs(prev => {
      const next = [...prev];
      next[index] = value;
      inputsRef.current = next;
      return next;
    });
  }, []);

  const handleNextInput = useCallback((index: number) => {
    const nextIndex = index + 1;
    if (nextIndex < inputRefs.current.length) {
      inputRefs.current[nextIndex]?.focus();
    }
  }, []);

  const handleConfirm = useCallback(() => {
    if (confirmedRef.current) return;
    const latestInputs = inputsRef.current;
    const newResults: ResultStatus[] = latestInputs.map((input, i) => {
      const trimmed = input.trim().toLowerCase();
      const expected = current.item.english[i].toLowerCase();
      return trimmed === expected ? 'correct' : 'wrong';
    });
    setResults(newResults);
    setConfirmed(true);
    confirmedRef.current = true;
    const passed = newResults.every(r => r === 'correct');
    if (passed) {
      setAllCorrect(true);
      playCorrect();
      fire();
      onPass(current.id);
      const excludeIds = loadIds(storageKey);
      excludeIds.push(current.id);
      localStorage.setItem(storageKey, JSON.stringify(excludeIds));
    } else {
      playWrong();
      // Collect wrong answers - only the words the user got wrong
      const wrongWords: string[] = [];
      newResults.forEach((r, i) => {
        if (r === 'wrong') {
          wrongWords.push(latestInputs[i].trim());
        }
      });
      // Store the full sentence as a wrong answer
      onWrong({
        id: current.id,
        type: 'sentence',
        chinese: current.item.chinese,
        english: current.item.english.join(' '),
        userAnswer: latestInputs.map(l => l.trim()).join(' ') || '(未输入)',
        source: current.item.source,
        level: current.item.level,
      });
    }
  }, [current, fire, onPass, onWrong, playCorrect, playWrong, storageKey]);

  const handleNext = useCallback(() => {
    const excludeIds = loadIds(storageKey);
    const next = getRandomSentence(levelSentences, excludeIds);
    setCurrent(next);
  }, [levelSentences, storageKey]);

  const handleSpeak = useCallback(() => {
    speak(current.item.english.join(' '));
  }, [speak, current]);

  return (
    <div className="learning-page">
      <AnimatePresence mode="wait">
        <motion.div
          key={questionKey}
          className="question-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          <motion.div
            className="chinese-text"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, delay: 0.05 }}
          >
            <span>{current.item.chinese}</span>
            <PlayButton onClick={handleSpeak} status={status} />
          </motion.div>
          <motion.div
            className="source-label"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
          >
            — {current.item.source}
          </motion.div>
          <motion.div
            className="words-row"
            variants={stagger}
            initial="hidden"
            animate="show"
            key={`words-${questionKey}`}
          >
            {current.item.english.map((word, i) => (
              <motion.span key={`${current.id}-${i}`} variants={wordVariant}>
                <WordInput
                  ref={(el: HTMLInputElement | null) => { inputRefs.current[i] = el; }}
                  expected={word}
                  index={i}
                  value={inputs[i]}
                  result={results[i]}
                  disabled={confirmed || allCorrect}
                  onChange={handleChange}
                  onConfirm={handleConfirm}
                  onNext={handleNextInput}
                />
              </motion.span>
            ))}
          </motion.div>
          {!confirmed && (
            <motion.button
              className="confirm-btn"
              onClick={handleConfirm}
              whileHover={{ scale: 1.04 }}
              whileTap={buttonTap}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              确认
            </motion.button>
          )}
          {allCorrect && (
            <motion.div
              className="success-message"
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 10 }}
            >
              太棒了！🎉
            </motion.div>
          )}
          {confirmed && (
            <motion.button
              className="next-btn"
              onClick={handleNext}
              whileHover={{ scale: 1.04 }}
              whileTap={buttonTap}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              下一句 →
            </motion.button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
