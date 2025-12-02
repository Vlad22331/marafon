// src/App.jsx
import React from 'react';
import { useGameState } from './hooks/useGameState';
import { useTimer } from './hooks/useTimer';
import RoleSelect from './components/RoleSelect';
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

  const { timeLeft, resetTimer, formatTime } = useTimer(
    gameState,
    () => setGameState('defeat'),
    300
  );

  // Роутінг між екранами
  if (gameState === 'role-select') {
    return <RoleSelect onStartGame={startGame} />;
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

  if (gameState === 'playing' && role === 'analyst') {
    return (
      <AnalystView
        lives={lives}
        timeLeft={timeLeft}
        formatTime={formatTime}
      />
    );
  }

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