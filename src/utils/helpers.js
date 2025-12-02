// src/utils/helpers.js

/**
 * Генерує випадковий серійний номер (5 символів: літери + цифри)
 * Приклад: "A7F3K", "2K9B4"
 */
export function generateSerial() {
  const chars = 'ABCDEFGHKLMNPQRSTUVWXYZ';
  const nums = '0123456789';
  let serial = '';
  for (let i = 0; i < 5; i++) {
    if (Math.random() > 0.5) {
      serial += chars[Math.floor(Math.random() * chars.length)];
    } else {
      serial += nums[Math.floor(Math.random() * nums.length)];
    }
  }
  return serial;
}

/**
 * Перевіряє чи останній символ серійника парний
 * Використовується для SQL Injection модуля
 */
export function isEven(serial) {
  const lastChar = serial[serial.length - 1];
  if (!isNaN(lastChar)) {
    return parseInt(lastChar) % 2 === 0;
  }
  return false;
}

/**
 * Обчислює суму серійного номера для Path Traversal
 * Літери: A=1, B=2, ..., Z=26
 * Цифри: їх значення
 * Приклад: "2K7B4" = 2+11+7+2+4 = 26
 */
export function calculateSerialSum(serial) {
  let sum = 0;
  for (let char of serial) {
    if (!isNaN(char)) {
      sum += parseInt(char);
    } else {
      sum += char.charCodeAt(0) - 64; // A=1, B=2, ...
    }
  }
  return sum;
}

/**
 * Вибирає випадковий елемент з масиву
 */
export function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Форматує секунди у вигляд MM:SS
 */
export function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}