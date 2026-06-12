import { useState, useCallback } from 'react';
import type { Mode, Level, Tab } from './types';
import { useUsers } from './hooks/useUsers';
import { useProgress } from './hooks/useProgress';
import { useWrongList } from './hooks/useWrongList';
import ErrorBoundary from './components/ErrorBoundary';
import Header from './components/Header';
import SentenceMode from './components/SentenceMode';
import WordMode from './components/WordMode';
import Ranking from './components/Ranking';
import WrongList from './components/WrongList';
import './App.css';

export default function App() {
  const [mode, setMode] = useState<Mode>('sentence');
  const [tab, setTab] = useState<Tab>('learn');
  const [level, setLevel] = useState<Level>('beginner');
  const { users, currentUser, switchUser, addUser } = useUsers();
  const { addPassedWord, addPassedSentence } = useProgress(currentUser.id);
  const { addWrong } = useWrongList();

  const handlePassWord = useCallback((id: number) => {
    addPassedWord(id);
  }, [addPassedWord]);

  const handlePassSentence = useCallback((id: number) => {
    addPassedSentence(id);
  }, [addPassedSentence]);

  return (
    <ErrorBoundary>
    <div className="app">
      <Header
        mode={mode}
        tab={tab}
        level={level}
        users={users}
        currentUser={currentUser}
        onModeChange={setMode}
        onTabChange={setTab}
        onLevelChange={setLevel}
        onSwitchUser={switchUser}
        onAddUser={addUser}
        streak={0}
        passedCount={0}
        passedWords={0}
        passedSentences={0}
      />
      <main className="main">
        {tab === 'learn' ? (
          mode === 'sentence' ? (
            <SentenceMode
              level={level}
              userId={currentUser.id}
              onPass={handlePassSentence}
              onWrong={addWrong}
            />
          ) : (
            <WordMode
              level={level}
              userId={currentUser.id}
              onPass={handlePassWord}
              onWrong={addWrong}
            />
          )
        ) : tab === 'ranking' ? (
          <Ranking />
        ) : (
          <WrongList />
        )}
      </main>
    </div>
    </ErrorBoundary>
  );
}
