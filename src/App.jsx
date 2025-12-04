// src/App.jsx
import React, { useState, useEffect } from 'react';
import { useGameState } from './hooks/useGameState';
import { useTimer } from './hooks/useTimer';
import RoleSelect from './components/RoleSelect';
import LevelSelect from './components/LevelSelect';
import HackerView from './components/HackerView';
import AnalystView from './components/AnalystView';
import VictoryScreen from './components/VictoryScreen';
import DefeatScreen from './components/DefeatScreen';
import './styles/crt-effects.css';

const App = () => {
  const {
    gameState,
    role,
    lives,
    currentChallenge,
    challenges,
    systemInfo,
    input,
    feedback,
    startGame,
    handleSubmit,
    resetGame,
    setInput,
    setGameState
  } = useGameState();

  const [pendingRole, setPendingRole] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [currentLevel, setCurrentLevel] = useState(1);

  const [maxUnlockedLevel, setMaxUnlockedLevel] = useState(() => {
    if (typeof window === 'undefined') return 1;
    const saved = window.localStorage.getItem('lf_max_level');
    const n = saved ? parseInt(saved, 10) : 1;
    return Number.isNaN(n) || n < 1 ? 1 : n;
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('lf_max_level', String(maxUnlockedLevel));
    }
  }, [maxUnlockedLevel]);

  useEffect(() => {
    if (gameState === 'role-select') {
      setPendingRole(null);
      setSelectedLevel(1);
    }
  }, [gameState]);

  useEffect(() => {
    if (gameState === 'victory' && role === 'hacker') {
      setMaxUnlockedLevel((prev) => {
        const next = Math.max(prev, currentLevel + 1);
        return next > 3 ? 3 : next;
      });
    }
  }, [gameState, role, currentLevel]);

  const timerState =
    role === 'hacker' && gameState === 'playing' ? 'playing' : 'idle';

  const { timeLeft, resetTimer, formatTime } = useTimer(
    timerState,
    () => setGameState('defeat'),
    300
  );

  // --------- ЕКРАНИ ---------

  if (gameState === 'role-select') {
    if (!pendingRole) {
      return (
        <RoleSelect
          onStartGame={(chosenRole) => {
            if (chosenRole === 'hacker') {
              setPendingRole('hacker');
            } else if (chosenRole === 'analyst') {
              setCurrentLevel(1);
              startGame('analyst');
            }
          }}
        />
      );
    }

    if (pendingRole === 'hacker') {
      return (
        <LevelSelect
          maxUnlockedLevel={maxUnlockedLevel}
          selectedLevel={selectedLevel}
          onSelectLevel={setSelectedLevel}
          onStart={() => {
            setCurrentLevel(selectedLevel);
            startGame('hacker', selectedLevel);
            resetTimer();
          }}
          onBack={() => setPendingRole(null)}
        />
      );
    }
  }

  if (gameState === 'playing' && role === 'hacker') {
    return (
      <HackerView
        challenge={challenges[currentChallenge]}
        systemInfo={systemInfo}
        input={input}
        feedback={feedback}
        lives={lives}
        timeLeft={timeLeft}
        formatTime={formatTime}
        currentChallenge={currentChallenge}
        totalChallenges={challenges.length}
        onInputChange={setInput}
        onSubmit={handleSubmit}
      />
    );
  }

  // ⬇ ТУТ ГОЛОВНЕ ОНОВЛЕННЯ
  if (gameState === 'playing' && role === 'analyst') {
    return (
      <AnalystView
        onExit={() => {
          resetGame();
        }}
      />
    );
  }

  if (gameState === 'victory') {
    return (
      <VictoryScreen
        timeUsed={300 - timeLeft}
        onExit={() => resetGame()}
        lives={lives}
        formatTime={formatTime}
        onRestart={() => {
          resetGame();
          resetTimer();
        }}
      />
    );
  }

  if (gameState === 'defeat') {
    return (
      <DefeatScreen
        timeLeft={timeLeft}
        currentChallenge={currentChallenge}
        totalChallenges={challenges.length}
        onRestart={() => {
          resetGame();
          resetTimer();
        }}
      />
    );
  }

  return null;
};

export default App;
