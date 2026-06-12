import { forwardRef } from 'react';
import type { ResultStatus } from '../types';

interface WordInputProps {
  expected: string;
  index: number;
  value: string;
  result: ResultStatus;
  disabled: boolean;
  onChange: (index: number, value: string) => void;
  onConfirm: () => void;
  onNext: (index: number) => void;
}

const WordInput = forwardRef<HTMLInputElement, WordInputProps>(
  function WordInput({ expected, index, value, result, disabled, onChange, onConfirm, onNext }, ref) {
    const minWidth = Math.max(expected.length * 14 + 16, 40);

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onConfirm();
      } else if (e.key === 'Tab' || e.key === ' ') {
        e.preventDefault();
        onNext(index);
      }
    };

    const isCorrect = result === 'correct';
    const isWrong = result === 'wrong';

    return (
      <span className="word-input-wrapper" style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', margin: '0 4px 8px' }}>
        <input
          ref={ref}
          className={`word-input ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`}
          type="text"
          value={value}
          disabled={disabled}
          onChange={e => onChange(index, e.target.value)}
          onKeyDown={handleKeyDown}
          style={{ minWidth, width: minWidth }}
          autoComplete="off"
          spellCheck={false}
        />
        <span className={`underline ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`} style={{ width: minWidth }}>
          {expected}
        </span>
      </span>
    );
  }
);

export default WordInput;
