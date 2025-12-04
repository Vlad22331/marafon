// src/components/AnalystView.jsx
import React from 'react';
import { getAllManualSections } from '../data/manualSections';

/**
 * Маппінг кольорів для Tailwind (щоб класи компілювались)
 */
const colorClasses = {
  white: 'text-white',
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
  'amber-400': 'text-amber-400',
  'indigo-400': 'text-indigo-400'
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
  'amber-700': 'border-amber-700',
  'indigo-700': 'border-indigo-700',
  'gray-700': 'border-gray-700'
};

/**
 * Спеціальний рендер для модуля WAF-ADAPTIVE (таблиці)
 */
const WafMatrix = () => {
  const profiles = [
    {
      name: 'STRICT',
      rows: [
        { reaction: '403 BLOCK', s0: 'OBFUSCATE',     s1: 'SWITCH VECTOR', s2: 'CHAIN' },
        { reaction: '500 ERROR', s0: 'CHAIN',         s1: 'OBFUSCATE',     s2: 'SWITCH VECTOR' },
        { reaction: 'REDIRECT CAPTCHA', s0: 'LOW & SLOW', s1: 'OBFUSCATE', s2: 'SWITCH VECTOR' },
        { reaction: 'NORMAL 200', s0: 'LOW & SLOW',   s1: 'LOW & SLOW',    s2: 'CHAIN' }
      ]
    },
    {
      name: 'BALANCED',
      rows: [
        { reaction: '403 BLOCK', s0: 'SWITCH VECTOR', s1: 'OBFUSCATE',     s2: 'CHAIN' },
        { reaction: '500 ERROR', s0: 'OBFUSCATE',     s1: 'CHAIN',         s2: 'CHAIN' },
        { reaction: 'REDIRECT CAPTCHA', s0: 'OBFUSCATE', s1: 'LOW & SLOW', s2: 'SWITCH VECTOR' },
        { reaction: 'NORMAL 200', s0: 'LOW & SLOW',   s1: 'LOW & SLOW',    s2: 'CHAIN' }
      ]
    },
    {
      name: 'LEGACY',
      rows: [
        { reaction: '403 BLOCK', s0: 'OBFUSCATE',     s1: 'SWITCH VECTOR', s2: 'LOW & SLOW' },
        { reaction: '500 ERROR', s0: 'OBFUSCATE',     s1: 'SWITCH VECTOR', s2: 'CHAIN' },
        { reaction: 'REDIRECT CAPTCHA', s0: 'SWITCH VECTOR', s1: 'OBFUSCATE', s2: 'CHAIN' },
        { reaction: 'NORMAL 200', s0: 'LOW & SLOW',   s1: 'LOW & SLOW',    s2: 'CHAIN' }
      ]
    }
  ];

  return (
    <div className="space-y-3 text-[9px]">
      <p className="text-blue-200 mb-1">
        На кожен сигнал WAF вибери дію згідно з профілем та STRIKES:
      </p>

      {profiles.map((profile) => (
        <div key={profile.name} className="border border-yellow-700 p-2">
          <p className="font-bold text-yellow-300 mb-1">
            PROFILE: {profile.name}
          </p>
          <table className="w-full border-collapse text-[9px]">
            <thead>
              <tr>
                <th className="border border-yellow-700 px-1 py-1 text-left">
                  РЕАКЦІЯ WAF
                </th>
                <th className="border border-yellow-700 px-1 py-1 text-center">
                  STRIKES = 0
                </th>
                <th className="border border-yellow-700 px-1 py-1 text-center">
                  STRIKES = 1
                </th>
                <th className="border border-yellow-700 px-1 py-1 text-center">
                  STRIKES ≥ 2
                </th>
              </tr>
            </thead>
            <tbody>
              {profile.rows.map((row) => (
                <tr key={row.reaction}>
                  <td className="border border-yellow-700 px-1 py-1">
                    {row.reaction}
                  </td>
                  <td className="border border-yellow-700 px-1 py-1 text-center">
                    {row.s0}
                  </td>
                  <td className="border border-yellow-700 px-1 py-1 text-center">
                    {row.s1}
                  </td>
                  <td className="border border-yellow-700 px-1 py-1 text-center">
                    {row.s2}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      <p className="text-blue-200 mt-1">
        ⚠ STRIKES показує кількість помилок. Як тільки значення змінюється, користуйся
        колонкою для нового значення STRIKES.
      </p>
    </div>
  );
};

/**
 * Компонент для рендерингу однієї секції мануалу
 */
const ManualSection = ({ section }) => {
  const textColor = colorClasses[section.color] || 'text-green-400';
  const borderColor = borderClasses[section.borderColor] || 'border-blue-800';

  // рекурсивний рендер правил будь-якої глибини (для всіх, крім WAF-таблиці)
  const renderRule = (rule, index, depth = 0) => {
    const key = `${section.category}-${depth}-${index}`;

    if (!rule) return null;

    if (typeof rule === 'string') {
      return (
        <li key={key} className="text-blue-200">
          {rule}
        </li>
      );
    }

    const hasCondition = !!rule.condition;
    const hasPayload = !!rule.payload;
    const hasText = !!rule.text;
    const hasExtra = !!rule.extra;
    const hasNested = Array.isArray(rule.nested) && rule.nested.length > 0;

    if (!hasCondition && !hasPayload && !hasText && !hasExtra && hasNested) {
      return (
        <React.Fragment key={key}>
          {rule.nested.map((nestedRule, nestedIndex) =>
            renderRule(nestedRule, `${index}-${nestedIndex}`, depth + 1)
          )}
        </React.Fragment>
      );
    }

    return (
      <li key={key} className="text-blue-200">
        {hasCondition && (
          <span className="font-semibold">
            {rule.condition}
          </span>
        )}

        {hasText && (
          <>
            {hasCondition && <br />}
            <span className="ml-4">
              {rule.text}
            </span>
          </>
        )}

        {hasPayload && (
          <>
            <br />
            <code className={`ml-4 ${textColor} text-[9px]`}>
              {rule.payload}
            </code>
          </>
        )}

        {hasExtra && (
          <>
            <br />
            <span className="ml-4 text-[9px]">
              {rule.extra}
            </span>
          </>
        )}

        {hasNested && (
          <ul className="ml-4 mt-1 space-y-1">
            {rule.nested.map((nestedRule, nestedIndex) =>
              renderRule(nestedRule, nestedIndex, depth + 1)
            )}
          </ul>
        )}
      </li>
    );
  };

  // спеціальний випадок — модуль WAF як таблиці
  if (section.category === 'waf-adaptive') {
    return (
      <div className={`border ${borderColor} p-3`}>
        <h3 className={`font-bold mb-2 ${textColor}`}>
          {section.title}
        </h3>

        {/* Перші кілька звичайних правил з описом модуля */}
        <ul className="space-y-1 mb-3">
          {section.rules.slice(0, 4).map((rule, index) =>
            renderRule(rule, index, 0)
          )}
        </ul>

        {/* Табличне представлення відповідностей */}
        <WafMatrix />

        {/* Завершальні правила (якщо є) */}
        {section.rules.length > 4 && (
          <ul className="space-y-1 mt-3">
            {section.rules.slice(4).map((rule, index) =>
              renderRule(rule, index + 4, 0)
            )}
          </ul>
        )}
      </div>
    );
  }

  return (
    <div className={`border ${borderColor} p-3`}>
      <h3 className={`font-bold mb-2 ${textColor}`}>
        {section.title}
      </h3>
      <ul className="space-y-1">
        {section.rules.map((rule, index) => renderRule(rule, index, 0))}
      </ul>
    </div>
  );
};

/**
 * Головний компонент - інтерфейс аналітика (мануал)
 */
const AnalystView = () => {
  const manualSections = getAllManualSections();
  const moduleSections = manualSections.filter(
    (sec) => sec.category !== 'general'
  );

  return (
    <div className="crt-flicker min-h-screen bg-black text-[#00b3ff] font-mono p-4 md:p-8">
      <div className="crt max-w-4xl mx-auto border-4 border-[#00b3ff] p-4 md:p-6">
        <div className="relative z-10">
          {/* Header */}
          <div className="flex flex-col mb-6 pb-3 border-b border-blue-800 gap-1">
            <h1 className="text-xl md:text-2xl font-bold tracking-[0.15em]">
              МАНУАЛ OWASP
            </h1>
            <p className="text-[10px] text-blue-300">
              Аналітик має тільки правила. Про час і життя дбає хакер.
            </p>
          </div>

          {/* Manual content */}
          <div className="bg-black border-2 border-[#00b3ff] p-4 space-y-4 text-[10px] max-h-[70vh] overflow-y-auto">
            <h2 className="text-sm font-bold mb-2 sticky top-0 bg-black pb-2">
              ПРАВИЛА ДЛЯ МОДУЛІВ ({moduleSections.length} ТИПІВ)
            </h2>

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
