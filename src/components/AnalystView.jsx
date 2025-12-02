// src/components/AnalystView.jsx (ВИПРАВЛЕНА ВЕРСІЯ)
import React from 'react';
import { Clock, Heart } from 'lucide-react';
import { getAllManualSections } from '../data/manualSections';

/**
 * Маппінг кольорів для Tailwind (щоб класи компілювались)
 */
const colorClasses = {
  'green-400': 'text-green-400',
  'yellow-300': 'text-yellow-300',
  'red-400': 'text-red-400',
  'purple-400': 'text-purple-400',
  'orange-400': 'text-orange-400',
  'pink-400': 'text-pink-400',
  'cyan-400': 'text-cyan-400',
  'lime-400': 'text-lime-400',
  'rose-400': 'text-rose-400',
  'teal-400': 'text-teal-400',
  'violet-400': 'text-violet-400',
  'sky-400': 'text-sky-400',
  'amber-400': 'text-amber-400'
};

const borderClasses = {
  'blue-800': 'border-blue-800',
  'yellow-700': 'border-yellow-700',
  'red-700': 'border-red-700',
  'purple-700': 'border-purple-700',
  'orange-700': 'border-orange-700',
  'pink-700': 'border-pink-700',
  'cyan-700': 'border-cyan-700',
  'lime-700': 'border-lime-700',
  'rose-700': 'border-rose-700',
  'teal-700': 'border-teal-700',
  'violet-700': 'border-violet-700',
  'sky-700': 'border-sky-700',
  'amber-700': 'border-amber-700'
};

/**
 * Компонент для рендерингу однієї секції мануалу
 */
const ManualSection = ({ section }) => {
  const textColor = colorClasses[section.color] || 'text-green-400';
  const borderColor = borderClasses[section.borderColor] || 'border-blue-800';

  const renderRule = (rule, index) => {
    // Простий текст
    if (typeof rule === 'string') {
      return (
        <li key={index} className="text-blue-200">
          {rule}
        </li>
      );
    }

    // Правило з умовою та payload
    if (rule.condition) {
      return (
        <li key={index} className="text-blue-200">
          {rule.condition}
          {rule.payload && (
            <>
              <br />
              <code className={`ml-4 ${textColor} text-[9px]`}>
                {rule.payload}
              </code>
            </>
          )}
          {rule.extra && (
            <>
              <br />
              <span className="text-[9px] ml-4">{rule.extra}</span>
            </>
          )}
          {rule.text && (
            <>
              <br />
              <span className="ml-4">{rule.text}</span>
            </>
          )}
          {/* Вкладені правила */}
          {rule.nested && (
            <ul className="ml-4 space-y-1 mt-1">
              {rule.nested.map((nestedRule, nestedIndex) => (
                <li key={nestedIndex}>
                  {nestedRule.condition}
                  {nestedRule.payload && (
                    <code className={`ml-2 ${textColor} text-[9px]`}>
                      {nestedRule.payload}
                    </code>
                  )}
                </li>
              ))}
            </ul>
          )}
        </li>
      );
    }

    // Тільки payload
    if (rule.payload) {
      return (
        <li key={index} className="text-blue-200">
          {rule.text && <span>{rule.text} </span>}
          <code className={`ml-2 ${textColor} text-[9px]`}>
            {rule.payload}
          </code>
        </li>
      );
    }

    return null;
  };

  return (
    <div className={`border ${borderColor} p-3`}>
      <h3 className={`font-bold mb-2 ${textColor}`}>
        {section.title}
      </h3>
      <ul className="space-y-1">
        {section.rules.map((rule, index) => renderRule(rule, index))}
      </ul>
    </div>
  );
};

/**
 * Головний компонент - інтерфейс аналітика (мануал)
 */
const AnalystView = ({ lives, timeLeft, formatTime }) => {
  const manualSections = getAllManualSections();

  return (
    <div className="crt-flicker min-h-screen bg-black text-[#00b3ff] font-mono p-4 md:p-8">
      <div className="crt max-w-4xl mx-auto border-4 border-[#00b3ff] p-4 md:p-6">
        <div className="relative z-10">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-3 border-b border-blue-800 gap-3">
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-[0.15em]">
                МАНУАЛ OWASP
              </h1>
              <p className="text-[10px] text-blue-300">
                Керуй діями хакера, не бачачи його екран.
              </p>
            </div>
            <div className="flex gap-6 text-[10px]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span className={timeLeft < 60 ? 'text-red-400 font-bold' : ''}>
                  {formatTime(timeLeft)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4" />
                <span>{Array(lives).fill('🟥').join(' ')}</span>
              </div>
            </div>
          </div>

          {/* Manual content */}
          <div className="bg-black border-2 border-[#00b3ff] p-4 space-y-4 text-[10px] max-h-[70vh] overflow-y-auto">
            <h2 className="text-sm font-bold mb-2 sticky top-0 bg-black pb-2">
              ПРАВИЛА ДЛЯ МОДУЛІВ (20 ТИПІВ)
            </h2>

            {/* Рендеримо всі секції мануалу */}
            {manualSections.map((section, index) => (
              <ManualSection key={index} section={section} />
            ))}
          </div>

          {/* Warning */}
          <div className="mt-4 bg-black border border-yellow-500 p-3 text-[10px] text-yellow-300">
            ⚠ ТИ НЕ БАЧИШ ЕКРАН ХАКЕРА. СТАВ ЗАПИТАННЯ, ФІЛЬТРУЙ ІНФУ ТА ДАВАЙ ЧІТКІ ІНСТРУКЦІЇ.
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalystView;