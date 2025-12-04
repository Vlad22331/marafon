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

  // ⬇ Локальний стан для вибору ролі/рівня
  const [pendingRole, setPendingRole] = useState(null);   // null | 'hacker'
  const [selectedLevel, setSelectedLevel] = useState(1);  // рівень, який вибрав гравець
  const [currentLevel, setCurrentLevel] = useState(1);    // рівень поточного забігу

  // прогрес рівнів у localStorage
  const [maxUnlockedLevel, setMaxUnlockedLevel] = useState(() => {
    if (typeof window === 'undefined') return 1;
    const saved = window.localStorage.getItem('lf_max_level');
    const n = saved ? parseInt(saved, 10) : 1;
    return Number.isNaN(n) || n < 1 ? 1 : n;
  });

  // синхронізуємо зміни прогресу в localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('lf_max_level', String(maxUnlockedLevel));
    }
  }, [maxUnlockedLevel]);

  // коли повертаємось у меню — скинути вибір ролі/рівня
  useEffect(() => {
    if (gameState === 'role-select') {
      setPendingRole(null);
      setSelectedLevel(1);
    }
  }, [gameState]);

  // при перемозі хакера — відкриваємо наступний рівень (до максимуму 3)
  useEffect(() => {
    if (gameState === 'victory' && role === 'hacker') {
      setMaxUnlockedLevel((prev) => {
        const next = Math.max(prev, currentLevel + 1);
        return next > 3 ? 3 : next;
      });
    }
  }, [gameState, role, currentLevel]);

  // таймер тільки для ХАКЕРА
  const timerState =
    role === 'hacker' && gameState === 'playing' ? 'playing' : 'idle';

  const { timeLeft, resetTimer, formatTime } = useTimer(
    timerState,
    () => setGameState('defeat'),
    300
  );

  // ===================== РОУТІНГ МІЖ ЕКРАНАМИ =====================

  // 1. Екран вибору ролі + рівня (двокроковий)
  if (gameState === 'role-select') {
    // Крок 1: обрати роль
    if (!pendingRole) {
      return (
        <RoleSelect
          onStartGame={(chosenRole) => {
            if (chosenRole === 'hacker') {
              // Переходимо до вибору рівня
              setPendingRole('hacker');
            } else if (chosenRole === 'analyst') {
              // Аналітику рівні не потрібні, просто запускаємо мануал
              setCurrentLevel(1);
              startGame('analyst');
            }
          }}
        />
      );
    }

    // Крок 2: для хакера показуємо вибір рівня
    if (pendingRole === 'hacker') {
      return (
        <LevelSelect
          maxUnlockedLevel={maxUnlockedLevel}
          selectedLevel={selectedLevel}
          onSelectLevel={setSelectedLevel}
          onStart={() => {
            setCurrentLevel(selectedLevel);
            // Якщо твій useGameState вже вміє приймати level — клас.
            // Якщо ні, другий аргумент просто буде проігнорований.
            startGame('hacker', selectedLevel);
            resetTimer();
          }}
          onBack={() => setPendingRole(null)}
        />
      );
    }
  }

  // 2. Хакер грає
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

  // 3. Аналітик — тільки мануал, без таймера/життів
  if (gameState === 'playing' && role === 'analyst') {
    return <AnalystView />;
  }

  // 4. Екран перемоги
  if (gameState === 'victory') {
    return (
      <VictoryScreen
        timeUsed={300 - timeLeft}
        lives={lives}
        formatTime={formatTime}
        onRestart={() => {
          resetGame();
          resetTimer();
        }}
      />
    );
  }

  // 5. Екран поразки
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
