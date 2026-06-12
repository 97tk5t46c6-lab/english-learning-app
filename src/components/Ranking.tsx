import { useMemo } from 'react';
import type { Progress } from '../types';

function loadUserProgress(userId: string): Progress {
  try {
    const raw = localStorage.getItem(`progress-${userId}`);
    if (!raw) return { streak: 0, lastStudyDate: '', passedCount: 0, passedWords: 0, passedSentences: 0, completedIds: [] };
    return JSON.parse(raw);
  } catch {
    return { streak: 0, lastStudyDate: '', passedCount: 0, passedWords: 0, passedSentences: 0, completedIds: [] };
  }
}

function loadUsers(): { users: { id: string; name: string }[]; currentUserId: string } {
  try {
    const raw = localStorage.getItem('el-users');
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return { users: [{ id: 'default', name: '默认用户' }], currentUserId: 'default' };
}

const RANKING_KEYS = [
  { key: 'streak', label: '学习天数', icon: '🔥', sort: 'desc' },
  { key: 'passedWords', label: '已掌握单词', icon: '📖', sort: 'desc' },
  { key: 'passedSentences', label: '已掌握句子', icon: '📝', sort: 'desc' },
  { key: 'passedCount', label: '总掌握数', icon: '✅', sort: 'desc' },
] as const;

export default function Ranking() {
  const { users } = loadUsers();
  const allData = useMemo(() => {
    return users.map(u => ({
      id: u.id,
      name: u.name,
      progress: loadUserProgress(u.id),
    }));
  }, [users]);

  return (
    <div className="learning-page">
      <div style={{ width: '100%', maxWidth: 500 }}>
        <h2 style={{ textAlign: 'center', marginBottom: 24, fontSize: 22 }}>🏆 学习排行榜</h2>
        {RANKING_KEYS.map(({ key, label, icon, sort }) => {
          const sorted = [...allData].sort((a, b) =>
            sort === 'desc'
              ? (b.progress[key as keyof Progress] as number) - (a.progress[key as keyof Progress] as number)
              : (a.progress[key as keyof Progress] as number) - (b.progress[key as keyof Progress] as number)
          );
          return (
            <div key={key} style={{ marginBottom: 32 }}>
              <h3 style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 12 }}>
                {icon} {label}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {sorted.map((u, i) => {
                  const value = u.progress[key as keyof Progress];
                  const isCurrent = u.id === (loadUsers().currentUserId);
                  return (
                    <div
                      key={u.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 14px',
                        borderRadius: 8,
                        background: isCurrent ? 'var(--accent)' : 'var(--card-bg)',
                        color: isCurrent ? '#fff' : 'var(--text)',
                        fontWeight: i === 0 && !isCurrent ? 700 : 400,
                        boxShadow: i === 0 && !isCurrent ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ width: 20, textAlign: 'center', opacity: 0.5, fontSize: 14 }}>
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                        </span>
                        <span>{u.name}</span>
                      </span>
                      <span style={{ fontWeight: 600 }}>{value}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
