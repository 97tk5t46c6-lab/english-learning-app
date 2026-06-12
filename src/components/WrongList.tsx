import { useCallback } from 'react';
import type { Level } from '../types';
import { useWrongList } from '../hooks/useWrongList';

const LEVEL_LABELS: Record<Level, string> = {
  beginner: '启蒙英语',
  children: '少儿英语',
  elementary: '初级英语',
  intermediate: '中级英语',
};

export default function WrongList() {
  const { wrongList, removeWrong, clearWrongList } = useWrongList();

  const handleRemove = useCallback(
    (id: number, type: 'word' | 'sentence') => {
      if (confirm('确定要移除这道题吗？')) {
        removeWrong(id, type);
      }
    },
    [removeWrong]
  );

  const handleClear = useCallback(() => {
    if (wrongList.length === 0) return;
    if (confirm(`确定要清空全部 ${wrongList.length} 道错题吗？`)) {
      clearWrongList();
    }
  }, [clearWrongList, wrongList.length]);

  if (wrongList.length === 0) {
    return (
      <div className="learning-page">
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🎯</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 18 }}>错题集是空的</p>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 8 }}>继续学习，做对就算过关！</p>
        </div>
      </div>
    );
  }

  return (
    <div className="learning-page">
      <div style={{ width: '100%', maxWidth: 500 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: 20 }}>
            ❌ 错题集 <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>({wrongList.length})</span>
          </h2>
          <button
            className="next-btn"
            onClick={handleClear}
            style={{ fontSize: 13, padding: '6px 14px', marginTop: 0 }}
          >
            清空
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {wrongList
            .sort((a, b) => (b.wrongCount as number) - (a.wrongCount as number))
            .map(w => (
              <div
                key={`${w.type}-${w.id}`}
                style={{
                  background: 'var(--card-bg)',
                  borderRadius: 10,
                  padding: 16,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                      <span style={{
                        fontSize: 11,
                        padding: '2px 8px',
                        borderRadius: 6,
                        background: w.type === 'word' ? '#ede9fe' : '#dbeafe',
                        color: w.type === 'word' ? '#7c3aed' : '#2563eb',
                      }}>
                        {w.type === 'word' ? '📖 单词' : '📝 句子'}
                      </span>
                      <span style={{
                        fontSize: 11,
                        padding: '2px 8px',
                        borderRadius: 6,
                        background: 'var(--border)',
                        color: 'var(--text-secondary)',
                      }}>
                        {LEVEL_LABELS[w.level]}
                      </span>
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>
                      {w.chinese}
                    </div>
                    <div style={{ fontSize: 15, color: 'var(--accent)', marginBottom: 4 }}>
                      {w.english}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--red)' }}>
                      你的回答：{w.userAnswer}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
                      错 {w.wrongCount} 次 · {w.firstWrongDate} 首次出错
                    </div>
                  </div>
                  <button
                    className="next-btn"
                    onClick={() => handleRemove(w.id, w.type)}
                    style={{ fontSize: 12, padding: '6px 12px', marginTop: 0, borderColor: 'var(--green)', color: 'var(--green)' }}
                  >
                    ✅ 已掌握
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
