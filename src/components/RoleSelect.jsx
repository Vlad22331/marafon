// src/components/RoleSelect.jsx
import React from 'react';
import { Shield, Terminal } from 'lucide-react';

const RoleSelect = ({ onStartGame }) => {
  return (
    <div className="crt-flicker min-h-screen bg-black text-[#00ff88] font-mono p-8 flex items-center justify-center">
      <div className="crt max-w-2xl w-full border-4 border-[#00ff88] p-6">
        <div className="relative z-10">
          <div className="text-center mb-12">
            <h1 className="text-2xl md:text-3xl font-bold mb-4 flex items-center justify-center gap-3 tracking-[0.15em]">
              <Shield className="w-8 h-8" />
              LAST FIREWALL
            </h1>
            <p className="text-xs text-green-300">ОБЕРИ СВОЮ РОЛЬ</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <button
              onClick={() => onStartGame('hacker')}
              className="bg-black border-2 border-[#00ff88] p-6 rounded-none hover:bg-[#001b14] transition"
            >
              <Terminal className="w-10 h-10 mx-auto mb-4" />
              <h2 className="text-lg font-bold mb-2">ХАКЕР</h2>
              <p className="text-[10px] text-green-300 leading-relaxed">
                Виконує експлойти за інструкціями аналітика.
              </p>
            </button>

            <button
              onClick={() => onStartGame('analyst')}
              className="bg-black border-2 border-[#00b3ff] p-6 rounded-none hover:bg-[#001322] transition"
            >
              <Shield className="w-10 h-10 mx-auto mb-4" />
              <h2 className="text-lg font-bold mb-2">АНАЛІТИК БЕЗПЕКИ</h2>
              <p className="text-[10px] text-blue-300 leading-relaxed">
                Читає мануал OWASP і керує діями хакера.
              </p>
            </button>
          </div>

          <div className="mt-4 p-3 bg-black border border-green-700 text-[10px] text-green-300 text-left">
            <h3 className="font-bold mb-1">ПРАВИЛА ГРИ:</h3>
            <ul className="text-[10px] space-y-1 list-disc list-inside text-green-300">
  <li>Оберіть ролі для двох гравців: ХАКЕР і АНАЛІТИК.</li>
  <li>Після вибору ролі хакер обирає рівень:  
      1-й — 3 задачі, 2-й — 5, 3-й — 7 (складність зростає).</li>
  <li>На всю гру є 5 хвилин і 3 життя (3 помилки = поразка).</li>
  <li>Спілкуйтесь голосом або в чаті: аналітик читає мануал, хакер виконує дії.</li>
</ul>

          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelect;