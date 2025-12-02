// src/components/HackerView.jsx
import React from 'react';
import { Clock, Heart } from 'lucide-react';

const HackerView = ({
  challenge,
  systemInfo,
  input,
  feedback,
  lives,
  timeLeft,
  formatTime,
  currentChallenge,
  totalChallenges,
  onInputChange,
  onSubmit
}) => {
  if (!challenge || !systemInfo) return null;

  // Маппінг категорій на текст для поля вводу
  const getInputLabel = (category) => {
    const labels = {
      'url': 'ВВЕДИ НОВИЙ URL:',
      'html': 'ВВЕДИ ЗНАЙДЕНИЙ ПАРОЛЬ:',
      'cookie': 'ВВЕДИ НОВЕ ЗНАЧЕННЯ COOKIE:',
      'sql-login': 'ВВЕДИ PAYLOAD ДЛЯ USERNAME:',
      'cmd': 'ВВЕДИ ШЛЯХ + ІНʼЄКЦІЮ КОМАНДИ:',
      'path': 'ВВЕДИ ШЛЯХ ДО ФАЙЛУ:',
      'xss': 'ВВЕДИ XSS PAYLOAD:',
      'idor': 'ВВЕДИ НОВИЙ URL ДЛЯ ПРОФІЛЮ:',
      'jwt': 'ВВЕДИ МОДИФІКОВАНИЙ PAYLOAD/JWT:',
      'file': 'ВВЕДИ ШЛЯХ ДЛЯ ПАРАМЕТРА file:',
      'csrf': 'ВВЕДИ НОВИЙ CSRF TOKEN:',
      'ssrf': 'ВВЕДИ URL ДЛЯ ПЕРЕВІРКИ:',
      'xxe': 'ВВЕДИ XML З EXTERNAL ENTITY:',
      'ldap': 'ВВЕДИ LDAP INJECTION PAYLOAD:',
      'nosql': 'ВВЕДИ NoSQL INJECTION:',
      'ssti': 'ВВЕДИ TEMPLATE PAYLOAD:',
      'mass-assign': 'ВВЕДИ ДОДАТКОВЕ ПОЛЕ (field=value):',
      'proto': 'ВВЕДИ JSON З PROTOTYPE:',
      'rate-limit': 'ВВЕДИ НОВИЙ ЗАГОЛОВОК:',
      'header-inject': 'ВВЕДИ URL З HEADER INJECTION:'
    };
    return labels[category] || 'ВВЕДИ ВІДПОВІДЬ:';
  };

  // Рендеринг системної інформації залежно від категорії
  const renderSystemInfo = () => {
    const { category } = challenge;

    const infoMap = {
      'url': () => (
        <>
          <p>ПОЧАТКОВИЙ URL:</p>
          <p className="break-all">{systemInfo.url}</p>
        </>
      ),
      'html': () => (
        <>
          <p>ФРАГМЕНТ HTML:</p>
          <pre className="bg-black border border-green-800 p-2 overflow-x-auto whitespace-pre-wrap">
            {systemInfo.html}
          </pre>
        </>
      ),
      'cookie': () => (
        <>
          <p>ВІДПОВІДЬ СЕРВЕРА:</p>
          <p className="break-all">{systemInfo.header}</p>
        </>
      ),
      'sql-login': () => (
        <>
          <p>DATABASE: {systemInfo.database}</p>
          <p>BACKEND: {systemInfo.backend}</p>
          <p>SERVER ID: {systemInfo.serverId}</p>
        </>
      ),
      'cmd': () => (
        <>
          <p>OS: {systemInfo.os}</p>
          <p>SHELL: {systemInfo.shell}</p>
          <p>PERMISSIONS: {systemInfo.permissions}</p>
        </>
      ),
      'path': () => (
        <>
          <p>VERSION: {systemInfo.version}</p>
          <p>SERIAL: {systemInfo.serial}</p>
          <p>CURRENT DIR: {systemInfo.currentDir}</p>
        </>
      ),
      'xss': () => (
        <>
          <p>СТОРІНКА ПОШУКУ:</p>
          <p>Параметр: {systemInfo.param}</p>
          <p>Результат виводиться без екранування.</p>
        </>
      ),
      'idor': () => (
        <>
          <p>ПОТОЧНА ССИЛКА:</p>
          <p className="break-all">{systemInfo.url}</p>
        </>
      ),
      'jwt': () => (
        <>
          <p>JWT HEADER:</p>
          <pre className="bg-black border border-green-800 p-2 overflow-x-auto text-[9px] whitespace-pre-wrap">
            {systemInfo.header}
          </pre>
          <p className="mt-1">JWT PAYLOAD (user):</p>
          <pre className="bg-black border border-green-800 p-2 overflow-x-auto text-[9px] whitespace-pre-wrap">
            {systemInfo.payloadUser}
          </pre>
        </>
      ),
      'file': () => (
        <>
          <p>БАЗОВИЙ ЗАПИТ:</p>
          <p className="break-all">
            {systemInfo.base}
            <span className="opacity-50">???</span>
          </p>
        </>
      ),
      'csrf': () => (
        <>
          <p>CSRF TOKEN:</p>
          <p className="break-all">{systemInfo.token}</p>
          <p>ДОВЖИНА: {systemInfo.tokenLength} символів</p>
          <p>ПЕРШИЙ СИМВОЛ: {systemInfo.firstChar}</p>
        </>
      ),
      'ssrf': () => (
        <>
          <p>INTERNAL NETWORK: {systemInfo.internalNetwork}</p>
          <p>FIREWALL STATUS: {systemInfo.firewallStatus}</p>
          <p>PORT: {systemInfo.port}</p>
        </>
      ),
      'xxe': () => (
        <>
          <p>PARSER VERSION: {systemInfo.parserVersion}</p>
          <p>VALIDATION: {systemInfo.validation}</p>
        </>
      ),
      'ldap': () => (
        <>
          <p>DIRECTORY TYPE: {systemInfo.directoryType}</p>
        </>
      ),
      'nosql': () => (
        <>
          <p>DATABASE: {systemInfo.database}</p>
          <p>ПРИЙМАЄ JSON: {systemInfo.acceptsJson ? 'TAK' : 'NI'}</p>
        </>
      ),
      'ssti': () => (
        <>
          <p>TEMPLATE ENGINE: {systemInfo.engine}</p>
        </>
      ),
      'mass-assign': () => (
        <>
          <p>ВІДПОВІДЬ СЕРВЕРА (JSON):</p>
          <pre className="bg-black border border-green-800 p-2 overflow-x-auto text-[9px]">
            {JSON.stringify(systemInfo.responseFields, null, 2)}
          </pre>
        </>
      ),
      'proto': () => (
        <>
          <p>FRAMEWORK: {systemInfo.framework}</p>
        </>
      ),
      'rate-limit': () => (
        <>
          <p>X-Forwarded-For: {systemInfo.hasForwardedFor ? 'ПІДТРИМУЄТЬСЯ' : 'НЕ ПІДТРИМУЄТЬСЯ'}</p>
          <p>USER-AGENT: {systemInfo.userAgent}</p>
          <p className="text-red-400 mt-2">⚠ Too many requests!</p>
        </>
      ),
      'header-inject': () => (
        <>
          <p>SERVER TYPE: {systemInfo.serverType}</p>
          <p>WAF (Web Application Firewall): {systemInfo.hasWaf ? 'ENABLED' : 'DISABLED'}</p>
        </>
      )
    };

    const renderer = infoMap[category];
    return renderer ? renderer() : <p>Невідома категорія</p>;
  };

  return (
    <div className="crt-flicker min-h-screen bg-black text-[#00ff88] font-mono p-4 md:p-8">
      <div className="crt max-w-4xl mx-auto border-4 border-[#00ff88] p-4 md:p-6">
        <div className="relative z-10">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-3 border-b border-green-700 gap-3">
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-[0.15em]">
                ТЕРМІНАЛ ХАКЕРА
              </h1>
              <p className="text-[10px] text-green-300">
                ЗАВДАННЯ {currentChallenge + 1} / {totalChallenges}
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

          {/* Challenge panel */}
          <div className="bg-black border-2 border-green-500 p-4 mb-4">
            <div className="mb-3 border-b border-green-900 pb-2">
              <h2 className="text-sm md:text-base font-bold tracking-[0.15em]">
                {challenge.title.toUpperCase()}
              </h2>
              <p className="mt-2 text-[10px] text-green-300">
                {challenge.description}
              </p>

              {/* System info */}
              <div className="mt-3 text-[10px] text-green-300 space-y-1">
                {renderSystemInfo()}
              </div>
            </div>

            {/* Input area */}
            <div className="pt-2 text-[10px]">
              <div className="mb-3">
                <div className="mb-1">
                  {getInputLabel(challenge.category)}
                </div>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => onInputChange(e.target.value)}
                  className="w-full bg-black border border-green-700 px-2 py-1 text-[#00ff88] focus:outline-none focus:border-[#00ff88]"
                  placeholder="Ввід хакера..."
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      onSubmit();
                    }
                  }}
                />
              </div>

              <button
                onClick={onSubmit}
                className="w-full mt-2 bg-[#00ff88] text-black font-bold py-2 px-4 text-[10px] tracking-[0.15em] border-2 border-black active:translate-y-[1px]"
              >
                ВИКОНАТИ
              </button>
            </div>

            {feedback && (
              <div
                className={`mt-3 p-2 text-[10px] border ${
                  feedback.includes('✅')
                    ? 'bg-green-900 border-green-500'
                    : 'bg-red-900 border-red-500'
                }`}
              >
                {feedback}
              </div>
            )}
          </div>

          <div className="bg-black border border-yellow-500 p-3 text-[10px] text-yellow-300">
            ⚠ СПІЛКУЙСЯ З АНАЛІТИКОМ. ТИ НЕ БАЧИШ МАНУАЛ.
          </div>
        </div>
      </div>
    </div>
  );
};

export default HackerView;