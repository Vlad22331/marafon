// src/components/DefeatScreen.jsx
import React from 'react';

const DefeatScreen = ({ timeLeft, currentChallenge, totalChallenges, onRestart }) => {
  return (
    <div className="crt-flicker min-h-screen bg-black text-red-400 font-mono p-8 flex items-center justify-center">
      <div className="crt text-center border-4 border-red-500 p-6">
        <div className="relative z-10">
          <h1 className="text-3xl md:text-5xl font-bold mb-4 tracking-[0.2em]">
            СИСТЕМУ ЗАБЛОКОВАНО
          </h1>
          <p className="text-xs md:text-sm mb-4">
            {timeLeft === 0 ? 'Час вийшов.' : 'Усі життя втрачені.'}
          </p>
          <p className="text-xs md:text-sm mb-6">
            ЗАВДАННЯ {currentChallenge + 1} / {totalChallenges}
          </p>
          <button
            onClick={onRestart}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 text-[10px] tracking-[0.15em] border-2 border-black active:translate-y-[1px]"
          >
            СПРОБУВАТИ ЩЕ РАЗ
          </button>
        </div>
      </div>
    </div>
  );
};

export default DefeatScreen;