// src/components/VictoryScreen.jsx
import React from 'react';

const VictoryScreen = ({ timeUsed, lives, formatTime, onRestart }) => {
  return (
    <div className="crt-flicker min-h-screen bg-black text-[#00ff88] font-mono p-8 flex items-center justify-center">
      <div className="crt text-center border-4 border-[#00ff88] p-6">
        <div className="relative z-10">
          <h1 className="text-3xl md:text-5xl font-bold mb-4 tracking-[0.2em]">
            СИСТЕМУ ЗЛАМАНО
          </h1>
          <p className="text-xs md:text-sm mb-4">
            Усі активні вразливості успішно використані.
          </p>
          <p className="text-xs md:text-sm mb-6">
            ЧАС: {formatTime(timeUsed)} | ЖИТТЯ: {lives}/3
          </p>
          <button
            onClick={onRestart}
            className="bg-[#00ff88] text-black font-bold py-2 px-6 text-[10px] tracking-[0.15em] border-2 border-black active:translate-y-[1px]"
          >
            ЗІГРАТИ ЩЕ РАЗ
          </button>
        </div>
      </div>
    </div>
  );
};

export default VictoryScreen;