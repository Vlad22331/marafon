// src/hooks/useGameState.js
import { useState, useCallback } from 'react';
import { getRandomChallenges } from '../data/challenges';
import { checkSolution } from '../utils/validators';

/**
 * Головний хук для управління станом гри
 */
export const useGameState = () => {
  const [gameState, setGameState] = useState('role-select'); // role-select, playing, victory, defeat
  const [role, setRole] = useState(null); // 'hacker' or 'analyst'
  const [lives, setLives] = useState(3);
  const [currentChallenge, setCurrentChallenge] = useState(0);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState('');
  const [systemInfo, setSystemInfo] = useState(null);
  const [challenges, setChallenges] = useState([]);

  /**
   * Початок гри - вибір ролі та генерація модулів
   */
  const startGame = useCallback((selectedRole) => {
    const picked = getRandomChallenges(5);
    setChallenges(picked);
    setRole(selectedRole);
    setGameState('playing');
    setCurrentChallenge(0);
    const system = picked[0].generateSystem();
    setSystemInfo(system);
    setLives(3);
    setInput('');
    setFeedback('');
  }, []);

  /**
   * Перевірка відповіді хакера
   */
  const handleSubmit = useCallback(() => {
    const challenge = challenges[currentChallenge];
    if (!challenge || !systemInfo) return;

    const isCorrect = checkSolution(challenge.category, input, systemInfo);

    if (isCorrect) {
      setFeedback(`✅ Доступ надано! Прапор: FLAG{${challenge.id}_pwned}`);
      
      setTimeout(() => {
        if (currentChallenge < challenges.length - 1) {
          // Перехід до наступного модуля
          const nextIndex = currentChallenge + 1;
          setCurrentChallenge(nextIndex);
          const newSystem = challenges[nextIndex].generateSystem();
          setSystemInfo(newSystem);
          setInput('');
          setFeedback('');
        } else {
          // Всі модулі пройдені - перемога!
          setGameState('victory');
        }
      }, 2000);
    } else {
      // Неправильна відповідь - втрата життя
      const newLives = lives - 1;
      setLives(newLives);
      setFeedback('❌ Доступ заборонено! Невірний payload / значення.');
      
      if (newLives === 0) {
        setGameState('defeat');
      }
    }
  }, [challenges, currentChallenge, systemInfo, input, lives]);

  /**
   * Скидання гри до початкового стану
   */
  const resetGame = useCallback(() => {
    setGameState('role-select');
    setRole(null);
    setLives(3);
    setCurrentChallenge(0);
    setInput('');
    setFeedback('');
    setSystemInfo(null);
    setChallenges([]);
  }, []);

  /**
   * Обробник зміни input
   */
  const handleInputChange = useCallback((value) => {
    setInput(value);
  }, []);

  return {
    // State
    gameState,
    role,
    lives,
    currentChallenge,
    challenges,
    systemInfo,
    input,
    feedback,

    // Actions
    startGame,
    handleSubmit,
    resetGame,
    setInput: handleInputChange,

    // Для defeat screen
    setGameState
  };
};