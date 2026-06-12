import { useState } from 'react';
import type { Mode, Level, Tab } from '../types';
import { LEVEL_LABELS } from '../types';
import type { User } from '../hooks/useUsers';

interface HeaderProps {
  mode: Mode;
  tab: Tab;
  level: Level;
  users: User[];
  currentUser: User;
  onModeChange: (mode: Mode) => void;
  onTabChange: (tab: Tab) => void;
  onLevelChange: (level: Level) => void;
  onSwitchUser: (userId: string) => void;
  onAddUser: (name: string) => void;
  streak: number;
  passedCount: number;
  passedWords: number;
  passedSentences: number;
}

export default function Header({
  mode, tab, level, users, currentUser,
  onModeChange, onTabChange, onLevelChange, onSwitchUser, onAddUser,
  streak, passedCount, passedWords, passedSentences,
}: HeaderProps) {
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');

  const handleAdd = () => {
    const name = newName.trim();
    if (!name) return;
    onAddUser(name);
    setNewName('');
    setAdding(false);
  };

  const tabs = [
    { id: 'learn' as Tab, label: '学习' },
    { id: 'ranking' as Tab, label: '排行榜' },
    { id: 'wrong' as Tab, label: '错题集' },
  ];

  return (
    <header className="header">
      <div className="header-stats">
        <span className="stat">
          👤 {currentUser.name}
        </span>
        <span className="stat">
          🔥 {streak} 天
        </span>
        <span className="stat">
          📖 {passedWords} 词
        </span>
        <span className="stat">
          📝 {passedSentences} 句
        </span>
        <span className="stat">
          ✅ {passedCount} 总
        </span>
      </div>
      <div className="header-controls">
        <select
          className="user-select"
          value={adding ? '_new' : currentUser.id}
          onChange={e => {
            if (e.target.value === '_new') {
              setAdding(true);
            } else {
              onSwitchUser(e.target.value);
            }
          }}
        >
          {users.map(u => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
          <option value="_new">+ 新建用户</option>
        </select>
        <select
          className="level-select"
          value={level}
          onChange={e => onLevelChange(e.target.value as Level)}
        >
          {(Object.keys(LEVEL_LABELS) as Level[]).map(lv => (
            <option key={lv} value={lv}>{LEVEL_LABELS[lv]}</option>
          ))}
        </select>
        <div className="header-tabs">
          {tabs.map(t => (
            <button
              key={t.id}
              className={`tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => onTabChange(t.id)}
            >
              {t.label}
            </button>
          ))}
          {tab === 'learn' && (
            <>
              <button
                className={`tab ${mode === 'sentence' ? 'active' : ''}`}
                onClick={() => onModeChange('sentence')}
              >
                句子
              </button>
              <button
                className={`tab ${mode === 'word' ? 'active' : ''}`}
                onClick={() => onModeChange('word')}
              >
                单词
              </button>
            </>
          )}
        </div>
      </div>

      {adding && (
        <div className="modal-overlay" onClick={() => setAdding(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>新建用户</h3>
            <input
              className="modal-input"
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
              placeholder="输入用户名"
              autoFocus
            />
            <div className="modal-actions">
              <button className="modal-btn cancel" onClick={() => setAdding(false)}>取消</button>
              <button className="modal-btn confirm" onClick={handleAdd}>创建</button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
