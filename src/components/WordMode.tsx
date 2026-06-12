import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Level } from '../types';
import { words } from '../data/words';
import { useSpeech } from '../hooks/useSpeech';
import { useConfetti } from '../hooks/useConfetti';
import { useSound } from '../hooks/useSound';
import PlayButton from './PlayButton';
import type { WrongAnswer } from '../types';

function loadIds(key: string): number[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

interface WordModeProps {
  level: Level;
  userId: string;
  onPass: (id: number) => void;
  onWrong: (item: Omit<WrongAnswer, 'wrongCount' | 'firstWrongDate' | 'lastWrongDate'>) => void;
}

function getRandomWord(levelWords: { item: typeof words[0]; id: number }[], excludeIds: number[]): { item: typeof words[0]; id: number } {
  const available = levelWords.filter(w => !excludeIds.includes(w.id));
  if (available.length === 0) {
    return levelWords[Math.floor(Math.random() * levelWords.length)];
  }
  return available[Math.floor(Math.random() * available.length)];
}

const buttonTap = { scale: 0.94 };

export default function WordMode({ level, userId, onPass, onWrong }: WordModeProps) {
  const storageKey = `word-progress-${userId}`;
  const levelWords = useMemo(
    () => words
      .map((w, i) => ({ item: w, id: i }))
      .filter(w => w.item.level === level),
    [level]
  );

  const [current, setCurrent] = useState(() => {
    const excludeIds = loadIds(storageKey);
    return getRandomWord(levelWords, excludeIds);
  });

  useEffect(() => {
    const excludeIds = loadIds(storageKey);
    const next = getRandomWord(levelWords, excludeIds);
    setCurrent(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  const [input, setInput] = useState('');
  const [result, setResult] = useState<'pending' | 'correct' | 'wrong'>('pending');
  const [confirmed, setConfirmed] = useState(false);
  const [allCorrect, setAllCorrect] = useState(false);
  const [questionKey, setQuestionKey] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputValueRef = useRef('');
  const confirmedRef = useRef(false);
  const { speak, status } = useSpeech();
  const { fire } = useConfetti();
  const { correct: playCorrect, wrong: playWrong } = useSound();

  useEffect(() => {
    inputValueRef.current = input;
  }, [input]);

  useEffect(() => {
    confirmedRef.current = confirmed;
  }, [confirmed]);

  useEffect(() => {
    setInput('');
    inputValueRef.current = '';
    setResult('pending');
    setConfirmed(false);
    confirmedRef.current = false;
    setAllCorrect(false);
    setQuestionKey(prev => prev + 1);
    setTimeout(() => inputRef.current?.focus(), 200);
  }, [current]);

  const handleConfirm = useCallback(() => {
    if (confirmedRef.current) return;
    const value = inputValueRef.current.trim().toLowerCase();
    const isCorrect = value === current.item.english.toLowerCase();
    setResult(isCorrect ? 'correct' : 'wrong');
    setConfirmed(true);
    confirmedRef.current = true;
    if (isCorrect) {
      setAllCorrect(true);
      playCorrect();
      fire();
      onPass(current.id);
      const excludeIds = loadIds(storageKey);
      excludeIds.push(current.id);
      localStorage.setItem(storageKey, JSON.stringify(excludeIds));
    } else {
      playWrong();
      onWrong({
        id: current.id,
        type: 'word',
        chinese: current.item.chinese,
        english: current.item.english,
        userAnswer: inputValueRef.current.trim() || '(未输入)',
        level: current.item.level,
      });
    }
  }, [current, fire, onPass, onWrong, playCorrect, playWrong, storageKey]);

  const handleNext = useCallback(() => {
    const excludeIds = loadIds(storageKey);
    const next = getRandomWord(levelWords, excludeIds);
    setCurrent(next);
  }, [levelWords, storageKey]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleConfirm();
    }
  };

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
            transition={{ duration: 0.35 }}
          >
            <span>{current.item.chinese}</span>
            <PlayButton onClick={() => speak(current.item.english)} status={status} />
          </motion.div>

          <motion.div
            className="single-word-input-wrapper"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <input
              ref={inputRef}
              className={`single-word-input ${result === 'correct' ? 'correct' : ''} ${result === 'wrong' ? 'wrong' : ''}`}
              type="text"
              value={input}
              disabled={confirmed || allCorrect}
              onChange={e => { setInput(e.target.value); inputValueRef.current = e.target.value; }}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              spellCheck={false}
              placeholder="输入英文单词"
            />
            <span className={`underline single ${result === 'correct' ? 'correct' : ''} ${result === 'wrong' ? 'wrong' : ''}`} style={{ width: Math.max(current.item.english.length * 16 + 16, 80) }}>
              {result !== 'pending' ? current.item.english : ''}
            </span>
          </motion.div>

          {!confirmed && (
            <motion.button
              className="confirm-btn"
              onClick={handleConfirm}
              whileHover={{ scale: 1.04 }}
              whileTap={buttonTap}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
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
              下一个 →
            </motion.button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
