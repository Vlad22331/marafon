// src/hooks/useTimer.js
import { useState, useEffect } from 'react';

/**
 * Хук для управління таймером гри
 * @param {string} gameState - поточний стан гри
 * @param {function} onTimeEnd - callback коли час закінчується
 * @param {number} initialTime - початковий час в секундах (за замовчуванням 300 = 5 хвилин)
 */
export const useTimer = (gameState, onTimeEnd, initialTime = 300) => {
  const [timeLeft, setTimeLeft] = useState(initialTime);

  useEffect(() => {
    // Таймер працює тільки коли гра активна
    if (gameState === 'playing' && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);

      return () => clearTimeout(timer);
    }

    // Коли час вийшов
    if (timeLeft === 0 && gameState === 'playing') {
      onTimeEnd();
    }
  }, [timeLeft, gameState, onTimeEnd]);

  /**
   * Скидає таймер до початкового значення
   */
  const resetTimer = () => {
    setTimeLeft(initialTime);
  };

  /**
   * Форматує секунди у вигляд MM:SS
   */
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return {
    timeLeft,
    resetTimer,
    formatTime
  };
};