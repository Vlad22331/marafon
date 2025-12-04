// src/components/LevelSelect.jsx
import React from 'react';

const LevelSelect = ({
  maxUnlockedLevel,
  selectedLevel,
  onSelectLevel,
  onStart,
  onBack
}) => {
  return (
    <div className="min-h-screen bg-black text-[#00ff88] flex items-center justify-center font-mono">
      <div className="border-4 border-[#00ff88] p-6 max-w-md w-full">
        <h1 className="text-2xl font-bold tracking-[0.2em] mb-4 text-center">
          РІВЕНЬ СКЛАДНОСТІ
        </h1>
        <p className="text-[10px] text-green-300 mb-4 text-center">
          Обери рівень для ХАКЕРА.
          {' '}
          Рівні вище {maxUnlockedLevel} заблоковані, доки не пройдеш попередні.
        </p>

        <div className="flex flex-col gap-2 mb-4">
          {[1, 2, 3].map((lvl) => {
            const locked = lvl > maxUnlockedLevel;
            const isSelected = selectedLevel === lvl;

            const base =
              'w-full border-2 py-2 text-sm font-bold tracking-[0.2em] ';
            let cls = base;

            if (locked) {
              cls += 'border-gray-600 text-gray-600 cursor-not-allowed';
            } else if (isSelected) {
              cls += 'border-[#00ff88] bg-[#00ff88] text-black';
            } else {
              cls +=
                'border-[#00ff88] text-[#00ff88] hover:bg-[#00ff88] hover:text-black';
            }

            return (
              <button
                key={lvl}
                type="button"
                disabled={locked}
                onClick={() => onSelectLevel(lvl)}
                className={cls}
              >
                РІВЕНЬ {lvl}
                {locked ? ' (ЗАБЛОКОВАНО)' : ''}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onStart}
          className="w-full border-2 border-[#00ff88] py-2 text-sm font-bold tracking-[0.2em] bg-[#00ff88] text-black active:translate-y-[1px]"
        >
          ПОЧАТИ ГРУ (ХАКЕР)
        </button>

        <button
          type="button"
          onClick={onBack}
          className="w-full mt-2 border border-green-700 py-1 text-[10px] text-green-300 hover:border-[#00ff88]"
        >
          ⬅ Назад до вибору ролі
        </button>
      </div>
    </div>
  );
};

export default LevelSelect;
