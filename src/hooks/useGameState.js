// src/hooks/useGameState.js
import { useState, useCallback } from 'react';
import { getChallengesForLevel } from '../data/challenges';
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
  const [currentLevel, setCurrentLevel] = useState(1);

  // запуск гри з урахуванням рівня
  const startGame = useCallback((selectedRole, level = 1) => {
    if (selectedRole === 'hacker') {
      setCurrentLevel(level);
    } else {
      setCurrentLevel(1);
    }

    const picked =
      selectedRole === 'hacker'
        ? getChallengesForLevel(level)
        : getChallengesForLevel(1);

    setChallenges(picked);
    setRole(selectedRole);
    setGameState('playing');
    setCurrentChallenge(0);
    setLives(3);
    setInput('');
    setFeedback('');

    if (picked.length > 0) {
      const system = picked[0].generateSystem();
      setSystemInfo(system);
    } else {
      setSystemInfo(null);
    }
  }, []);

  const goToNextChallenge = useCallback(() => {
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
  }, [currentChallenge, challenges]);

  const handleSubmit = useCallback(
    (overrideInput) => {
      const challenge = challenges[currentChallenge];
      if (!challenge || !systemInfo) return;

      const value =
        overrideInput !== undefined && overrideInput !== null
          ? overrideInput
          : input;

    // ⚙ 2. ЛАНЦЮГ СЕСІЙ (session-chain)
    if (challenge.category === 'session-chain') {
      const stageIndex = systemInfo.currentStage || 1; // 1..5
      const isCorrect = checkSolution(challenge.category, input, systemInfo);

      if (isCorrect) {
        const stages = systemInfo.stages || [];
        const stageData = stages[stageIndex - 1];
        const pos = parseInt(String(input), 10);

        if (
          !stageData ||
          !Array.isArray(stageData.tokens) ||
          Number.isNaN(pos) ||
          pos < 0 ||
          pos > 3
        ) {
          return;
        }

        const chosenValue = stageData.tokens[pos];

        // оновлюємо історію виборів (для валідатора, якщо треба)
        const newHistory = {
          ...(systemInfo.history || {}),
          [stageIndex]: {
            position: pos,
            value: chosenValue,
            display: stageData.display
          }
        };

        // якщо ще не фінальний етап — переходимо далі
        if (stageIndex < stages.length) {
          setSystemInfo({
            ...systemInfo,
            currentStage: stageIndex + 1,
            history: newHistory
          });
          setInput('');
          setFeedback(`✅ Етап ${stageIndex} пройдено!`);
          setTimeout(() => setFeedback(''), 1500);
        } else {
          // фінальний етап пройдено — модуль знешкоджено
          setFeedback(`✅ Модуль знешкоджено! FLAG{${challenge.id}_pwned}`);
          setTimeout(() => {
            if (currentChallenge < challenges.length - 1) {
              const nextIndex = currentChallenge + 1;
              const newSystem = challenges[nextIndex].generateSystem();
              setCurrentChallenge(nextIndex);
              setSystemInfo(newSystem);
              setInput('');
              setFeedback('');
            } else {
              setGameState('victory');
            }
          }, 2000);
        }
      } else {
        // ❌ ПОМИЛКА:
        // 1) зменшуємо життя
        // 2) ПОВНІСТЮ перегенеровуємо модуль (нові дисплеї й токени)
        const newLives = lives - 1;
        setLives(newLives);
        setInput('');
        setFeedback('❌ Помилка! Ланцюг скинуто. Дисплеї та токени перегенеровано.');

        if (newLives === 0) {
          setGameState('defeat');
        } else {
          // новий "ланцюг" із новими дисплеями / перетасованими токенами
          const newSystem = challenge.generateSystem();
          setSystemInfo(newSystem);
          setTimeout(() => setFeedback(''), 2000);
        }
      }

      // важливо: не падати в "стандартну" гілку
      return;
    }


      // ---------------- усі інші модулі (включно з race-scheduler) ----------------
      const isCorrect = checkSolution(challenge.category, value, systemInfo);

      if (isCorrect) {
        setFeedback(`✅ Доступ надано! Прапор: FLAG{${challenge.id}_pwned}`);
        setTimeout(() => {
          goToNextChallenge();
        }, 2000);
      } else {
        const newLives = lives - 1;
        setLives(newLives);
        setFeedback('❌ Доступ заборонено! Невірний payload / значення.');

        if (newLives === 0) {
          setGameState('defeat');
        }
      }
    },
    [challenges, currentChallenge, systemInfo, input, lives, goToNextChallenge]
  );

  const resetGame = useCallback(() => {
    setGameState('role-select');
    setRole(null);
    setLives(3);
    setCurrentChallenge(0);
    setInput('');
    setFeedback('');
    setSystemInfo(null);
    setChallenges([]);
    setCurrentLevel(1);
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
    startGame,
    handleSubmit,
    resetGame,
    setInput: handleInputChange,
    setGameState,
    currentLevel
  };
};
