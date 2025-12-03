// src/hooks/useGameState.js
import { useState, useCallback } from 'react';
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

  const handleSubmit = useCallback(() => {
    const challenge = challenges[currentChallenge];
    if (!challenge || !systemInfo) return;

    // Спеціальна логіка для багатоетапних модулів
    if (challenge.category === 'brute-pin') {
      const isCorrect = checkSolution(challenge.category, input, systemInfo);
      
      if (isCorrect) {
        const stage = systemInfo.currentStage;
        const stageData = systemInfo.stages[stage];
        const selectedPosition = parseInt(input);
        const selectedValue = stageData.pins[selectedPosition];
        
        // Зберігаємо вибір
        const choice = {
          position: selectedPosition,
          value: selectedValue,
          display: stageData.display
        };
        
        if (stage === 0) {
          // Етап 1 -> Етап 2
          setSystemInfo({
            ...systemInfo,
            currentStage: 1,
            stage1Choice: choice
          });
          setInput('');
          setFeedback('✅ Етап 1 пройдено! Переходимо до Етапу 2...');
          setTimeout(() => setFeedback(''), 1500);
        } else if (stage === 1) {
          // Етап 2 -> Етап 3
          setSystemInfo({
            ...systemInfo,
            currentStage: 2,
            stage2Choice: choice
          });
          setInput('');
          setFeedback('✅ Етап 2 пройдено! Фінальний етап...');
          setTimeout(() => setFeedback(''), 1500);
        } else {
          // Етап 3 -> Завершено
          setFeedback(`✅ Модуль знешкоджено! FLAG{${challenge.id}_pwned}`);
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
        }
      } else {
        // Помилка - скидаємо на етап 1
        setSystemInfo({
          ...systemInfo,
          currentStage: 0,
          stage1Choice: null,
          stage2Choice: null
        });
        const newLives = lives - 1;
        setLives(newLives);
        setInput('');
        setFeedback('❌ Помилка! Модуль скинуто на Етап 1.');
        
        if (newLives === 0) {
          setGameState('defeat');
        } else {
          setTimeout(() => setFeedback(''), 2000);
        }
      }
      return;
    }

    if (challenge.category === 'cookie-chain') {
      const isCorrect = checkSolution(challenge.category, input, systemInfo);
      
      if (isCorrect) {
        const wave = systemInfo.currentWave;
        let newChangedFields = [...(systemInfo.changedFields || [])];
        
        // Визначаємо що змінилось на поточній хвилі
        if (wave === 0) {
          if (input.includes('role=admin')) newChangedFields.push('role');
          else if (input.includes('access=root')) newChangedFields.push('access');
          else newChangedFields.push('priority');
        } else if (wave === 1) {
          if (input.includes('access=unrestricted')) newChangedFields.push('access');
          else if (input.includes('role=superadmin')) newChangedFields.push('role');
        }
        
        if (wave < 2) {
          // Переходимо до наступної хвилі
          setSystemInfo({
            ...systemInfo,
            currentWave: wave + 1,
            changedFields: newChangedFields
          });
          setInput('');
          setFeedback(`✅ Хвиля ${wave + 1} пройдена! Переходимо до хвилі ${wave + 2}...`);
          setTimeout(() => setFeedback(''), 1500);
        } else {
          // Хвиля 3 завершена - модуль знешкоджено
          setFeedback(`✅ Модуль знешкоджено! FLAG{${challenge.id}_pwned}`);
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
        }
      } else {
        // Помилка - скидаємо на хвилю 1
        setSystemInfo({
          ...systemInfo,
          currentWave: 0,
          changedFields: []
        });
        const newLives = lives - 1;
        setLives(newLives);
        setInput('');
        setFeedback('❌ Помилка! Модуль скинуто на Хвилю 1.');
        
        if (newLives === 0) {
          setGameState('defeat');
        } else {
          setTimeout(() => setFeedback(''), 2000);
        }
      }
      return;
    }

    // Стандартна логіка для інших модулів
    const isCorrect = checkSolution(challenge.category, input, systemInfo);

    if (isCorrect) {
      setFeedback(`✅ Доступ надано! Прапор: FLAG{${challenge.id}_pwned}`);
      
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
    setGameState
  };
};