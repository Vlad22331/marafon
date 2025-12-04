// src/hooks/useGameState.js
import { useState, useCallback, useEffect } from 'react';
import { getRandomChallenges } from '../data/challenges';
import { checkSolution } from '../utils/validators';

export const useGameState = () => {
  const [gameState, setGameState] = useState('role-select');
  const [role, setRole] = useState(null);
  const [lives, setLives] = useState(3);
  const [currentChallenge, setCurrentChallenge] = useState(0);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState('');
  const [systemInfo, setSystemInfo] = useState(null);
  const [challenges, setChallenges] = useState([]);

  // Глобальний таймер гри (секунди)
  const [timeLeft, setTimeLeft] = useState(300); // 5 хвилин

  const formatTime = useCallback((seconds) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(1, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }, []);

  // Таймер тікає ТІЛЬКИ для ролі "hacker"
  useEffect(() => {
    if (gameState !== 'playing' || role !== 'hacker') return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setGameState('defeat');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState, role]);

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
    setTimeLeft(300); // скидаємо таймер (тікає тільки в хакера)
  }, []);

  const handleSubmit = useCallback(() => {
    const challenge = challenges[currentChallenge];
    if (!challenge || !systemInfo) return;

    // ============================================
    // 1) БАГАТОЕТАПНИЙ МОДУЛЬ: ЛАНЦЮГ СЕСІЙ
    // ============================================
    if (challenge.category === 'session-chain') {
      const isCorrect = checkSolution(challenge.category, input, systemInfo);

      if (!isCorrect) {
        const newLives = lives - 1;
        setLives(newLives);
        setSystemInfo({
          ...systemInfo,
          currentStage: 1,
          history: {}
        });
        setInput('');
        setFeedback('❌ Помилка! Модуль скинуто на Етап 1.');

        if (newLives === 0) {
          setGameState('defeat');
        } else {
          setTimeout(() => setFeedback(''), 2000);
        }
        return;
      }

      // Якщо відповідь правильна — зберігаємо вибір і рухаємось далі
      const stageIndex = systemInfo.currentStage; // 1..5
      const stages = systemInfo.stages || [];
      const stageData = stages[stageIndex - 1];
      if (!stageData) return;

      const selectedPos = parseInt(String(input), 10); // 0..3
      const selectedValue = stageData.tokens[selectedPos];

      const newHistory = {
        ...(systemInfo.history || {}),
        [stageIndex]: {
          position: selectedPos,
          value: selectedValue,
          display: stageData.display
        }
      };

      // Якщо це не останній етап — переходимо до наступного
      if (stageIndex < stages.length) {
        setSystemInfo({
          ...systemInfo,
          currentStage: stageIndex + 1,
          history: newHistory
        });
        setInput('');
        setFeedback(
          `✅ Етап ${stageIndex} пройдено! Переходимо до Етапу ${
            stageIndex + 1
          }...`
        );
        setTimeout(() => setFeedback(''), 1500);
        return;
      }

      // Останній етап пройдено — модуль знешкоджено
      setFeedback(`✅ Модуль знешкоджено! FLAG{${challenge.id}_pwned}`);
      setInput('');

      setTimeout(() => {
        if (currentChallenge < challenges.length - 1) {
          const nextIndex = currentChallenge + 1;
          setCurrentChallenge(nextIndex);
          const newSystem = challenges[nextIndex].generateSystem();
          setSystemInfo(newSystem);
          setInput('');
          setFeedback('');
        } else {
          setGameState('victory');
        }
      }, 2000);

      return;
    }

    // ============================================
    // 2) УСІ ІНШІ МОДУЛІ — СТАНДАРТНА ЛОГІКА
    // ============================================
    const isCorrect = checkSolution(challenge.category, input, systemInfo);

    if (isCorrect) {
      setFeedback(`✅ Доступ надано! Прапор: FLAG{${challenge.id}_pwned}`);
      setInput('');

      setTimeout(() => {
        if (currentChallenge < challenges.length - 1) {
          const nextIndex = currentChallenge + 1;
          setCurrentChallenge(nextIndex);
          const newSystem = challenges[nextIndex].generateSystem();
          setSystemInfo(newSystem);
          setInput('');
          setFeedback('');
        } else {
          setGameState('victory');
        }
      }, 2000);
    } else {
      const newLives = lives - 1;
      setLives(newLives);
      setFeedback('❌ Доступ заборонено! Невірний payload / значення.');

      if (newLives === 0) {
        setGameState('defeat');
      } else {
        setTimeout(() => setFeedback(''), 2000);
      }
    }
  }, [challenges, currentChallenge, systemInfo, input, lives]);

  const resetGame = useCallback(() => {
    setGameState('role-select');
    setRole(null);
    setLives(3);
    setCurrentChallenge(0);
    setInput('');
    setFeedback('');
    setSystemInfo(null);
    setChallenges([]);
    setTimeLeft(300);
  }, []);

  const handleInputChange = useCallback((value) => {
    setInput(value);
  }, []);

  return {
    gameState,
    role,
    lives,
    currentChallenge,
    challenges,
    systemInfo,
    input,
    feedback,
    timeLeft,
    formatTime,
    startGame,
    handleSubmit,
    resetGame,
    setInput: handleInputChange,
    setGameState
  };
};
