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
      'cmd': 'ВВЕДИ КОМАНДУ З ІНʼЄКЦІЄЮ:',
      'path': 'ВВЕДИ ШЛЯХ ДО ФАЙЛУ:',
      'xss': 'ВВЕДИ XSS PAYLOAD:',
      'idor': 'ВВЕДИ НОВИЙ URL:',
      'jwt': 'ВВЕДИ МОДИФІКОВАНИЙ JWT PAYLOAD:',
      'file': 'ВВЕДИ ШЛЯХ ДЛЯ ПАРАМЕТРА file:',
      'csrf': 'ВВЕДИ НОВИЙ CSRF TOKEN:',
      'ssrf': 'ВВЕДИ URL ДЛЯ ЗАПИТУ:',
      'xxe': 'ВВЕДИ XML З EXTERNAL ENTITY:',
      'ldap': 'ВВЕДИ LDAP INJECTION PAYLOAD:',
      'nosql': 'ВВЕДИ NoSQL INJECTION:',
      'ssti': 'ВВЕДИ TEMPLATE PAYLOAD:',
      'mass-assign': 'ВВЕДИ ДОДАТКОВЕ ПОЛЕ:',
      'proto': 'ВВЕДИ JSON З PROTOTYPE:',
      'rate-limit': 'ВВЕДИ НОВИЙ ЗАГОЛОВОК:',
      'header-inject': 'ВВЕДИ URL З HEADER INJECTION:',
      'brute-pin': 'ОБЕРИ ПОЗИЦІЮ PIN (1-4):',
      'cookie-chain': 'ВВЕДИ ТРАНСФОРМОВАНИЙ COOKIE:'
    };
    return labels[category] || 'ВВЕДИ ВІДПОВІДЬ:';
  };

  // Рендеринг системної інформації залежно від категорії
  const renderSystemInfo = () => {
    const { category } = challenge;

    const infoMap = {
      // ============================================
      // 1. URL (ОНОВЛЕНО)
      // ============================================
      'url': () => (
        <>
          <p>URL:</p>
          <p className="break-all text-[9px]">{systemInfo.url}</p>
          <p className="mt-2">ПРОТОКОЛ: {systemInfo.protocol}</p>
          <p>КІЛЬКІСТЬ ПАРАМЕТРІВ: {systemInfo.paramCount}</p>
          {systemInfo.hasApi && <p className="text-yellow-400">⚠ URL містить "api"</p>}
          {systemInfo.path && <p>ШЛЯХ: {systemInfo.path}</p>}
        </>
      ),

      // ============================================
      // 2. HTML (ОНОВЛЕНО)
      // ============================================
      'html': () => (
        <>
          <p>ФРАГМЕНТ HTML:</p>
          <pre className="bg-black border border-green-800 p-2 overflow-x-auto whitespace-pre-wrap text-[8px]">
            {systemInfo.html}
          </pre>
          <p className="mt-2">КІЛЬКІСТЬ РЯДКІВ: {systemInfo.lineCount}</p>
          <p>АТРИБУТ ID: {systemInfo.hasId ? 'ТАК' : 'НІ'}</p>
        </>
      ),

      // ============================================
      // 3. COOKIE (ОНОВЛЕНО)
      // ============================================
      'cookie': () => (
        <>
          <p>SET-COOKIE HEADER:</p>
          <p className="break-all text-[9px]">{systemInfo.header}</p>
          <div className="mt-2 space-y-1">
            <p>HttpOnly: {systemInfo.hasHttpOnly ? '✓ ТАК' : '✗ НІ'}</p>
            <p>Secure: {systemInfo.hasSecure ? '✓ ТАК' : '✗ НІ'}</p>
            <p>SameSite: {systemInfo.hasSameSite ? `✓ ${systemInfo.sameSiteValue}` : '✗ НІ'}</p>
            <p>Кількість ";": {systemInfo.semicolonCount}</p>
          </div>
          {systemInfo.fields.role && <p className="mt-1">Поле role: {systemInfo.fields.role}</p>}
          {systemInfo.fields.access && <p>Поле access: {systemInfo.fields.access}</p>}
        </>
      ),

      // ============================================
      // 4. SQL INJECTION (БЕЗ ЗМІН)
      // ============================================
      'sql-login': () => (
        <>
          <p>DATABASE: {systemInfo.database}</p>
          <p>BACKEND: {systemInfo.backend}</p>
          <p>SERVER ID: {systemInfo.serverId}</p>
        </>
      ),

      // ============================================
      // 5. COMMAND INJECTION (БЕЗ ЗМІН)
      // ============================================
      'cmd': () => (
        <>
          <p>OS: {systemInfo.os}</p>
          <p>SHELL: {systemInfo.shell}</p>
          <p>PERMISSIONS: {systemInfo.permissions}</p>
        </>
      ),

      // ============================================
      // 6. PATH TRAVERSAL (БЕЗ ЗМІН)
      // ============================================
      'path': () => (
        <>
          <p>SERIAL: {systemInfo.serial}</p>
          <p>CURRENT DIR: {systemInfo.currentDir}</p>
        </>
      ),

      // ============================================
      // 7. XSS (ОНОВЛЕНО)
      // ============================================
      'xss': () => (
        <>
          <p>ТИП ПОЛЯ ВВОДУ: {systemInfo.inputType}</p>
          <p>ФІЛЬТР НА "script": {systemInfo.hasScriptFilter ? 'ТАК' : 'НІ'}</p>
        </>
      ),

      // ============================================
      // 8. IDOR (ОНОВЛЕНО)
      // ============================================
      'idor': () => (
        <>
          <p>ПОТОЧНИЙ URL:</p>
          <p className="break-all text-[9px]">{systemInfo.url}</p>
          <p className="mt-2">Слово "api" в URL: {systemInfo.hasApi ? 'ТАК' : 'НІ'}</p>
          <p>HTTP МЕТОД: {systemInfo.httpMethod}</p>
        </>
      ),

      // ============================================
      // 9. JWT (ОНОВЛЕНО)
      // ============================================
      'jwt': () => (
        <>
          <p>JWT HEADER:</p>
          <pre className="bg-black border border-green-800 p-2 overflow-x-auto text-[8px] whitespace-pre-wrap">
            {systemInfo.header}
          </pre>
          <p className="mt-1">JWT PAYLOAD:</p>
          <pre className="bg-black border border-green-800 p-2 overflow-x-auto text-[8px] whitespace-pre-wrap">
            {systemInfo.payload}
          </pre>
          <div className="mt-2">
            <p>АЛГОРИТМ: {systemInfo.algorithm}</p>
            <p>Поле "exp": {systemInfo.hasExp ? 'ТАК' : 'НІ'}</p>
            {systemInfo.hasKid && <p>Поле "kid": ТАК</p>}
          </div>
        </>
      ),

      // ============================================
      // 10. FILE INCLUDE (ОНОВЛЕНО)
      // ============================================
      'file': () => (
        <>
          <p>БАЗОВИЙ URL:</p>
          <p className="break-all text-[9px]">{systemInfo.baseUrl}</p>
          <p className="mt-2">ПОТОЧНИЙ ШЛЯХ: {systemInfo.currentPath}</p>
          {systemInfo.hasBackupMention && (
            <p className="text-yellow-400">⚠ Згадуються резервні копії (backup)</p>
          )}
        </>
      ),

      // ============================================
      // 11. CSRF (БЕЗ ЗМІН)
      // ============================================
      'csrf': () => (
        <>
          <p>CSRF TOKEN: {systemInfo.token}</p>
          <p>ДОВЖИНА: {systemInfo.tokenLength} символів</p>
          <p>ПЕРШИЙ СИМВОЛ: {systemInfo.firstChar}</p>
          <p>ТІЛЬКИ ЦИФРИ: {systemInfo.isOnlyDigits ? 'ТАК' : 'НІ'}</p>
        </>
      ),

      // ============================================
      // 12. SSRF (ОНОВЛЕНО)
      // ============================================
      'ssrf': () => (
        <>
          <p>INTERNAL NETWORK: {systemInfo.internalNetwork}</p>
          <p>FIREWALL STATUS: {systemInfo.firewallStatus}</p>
          <p>PORT: {systemInfo.port}</p>
        </>
      ),

      // ============================================
      // 13. XXE (БЕЗ ЗМІН)
      // ============================================
      'xxe': () => (
        <>
          <p>PARSER VERSION: {systemInfo.parserVersion}</p>
          <p>VALIDATION: {systemInfo.validation}</p>
        </>
      ),

      // ============================================
      // 14. LDAP (БЕЗ ЗМІН)
      // ============================================
      'ldap': () => (
        <>
          <p>DIRECTORY TYPE: {systemInfo.directoryType}</p>
        </>
      ),

      // ============================================
      // 15. NoSQL (БЕЗ ЗМІН)
      // ============================================
      'nosql': () => (
        <>
          <p>DATABASE: MongoDB</p>
          <p>ПРИЙМАЄ JSON: {systemInfo.acceptsJson ? 'ТАК' : 'НІ'}</p>
        </>
      ),

      // ============================================
      // 16. SSTI (БЕЗ ЗМІН)
      // ============================================
      'ssti': () => (
        <>
          <p>TEMPLATE ENGINE: {systemInfo.engine}</p>
        </>
      ),

      // ============================================
      // 17. MASS ASSIGNMENT (ОНОВЛЕНО)
      // ============================================
      'mass-assign': () => (
        <>
          <p>JSON ВІДПОВІДЬ СЕРВЕРА:</p>
          <pre className="bg-black border border-green-800 p-2 overflow-x-auto text-[8px]">
            {systemInfo.responseJson}
          </pre>
        </>
      ),

      // ============================================
      // 18. PROTOTYPE POLLUTION (БЕЗ ЗМІН)
      // ============================================
      'proto': () => (
        <>
          <p>FRAMEWORK: {systemInfo.framework}</p>
        </>
      ),

      // ============================================
      // 19. RATE LIMIT (ОНОВЛЕНО)
      // ============================================
      'rate-limit': () => (
        <>
          <p>X-Forwarded-For: {systemInfo.supportsXForwardedFor ? 'ПІДТРИМУЄТЬСЯ' : 'НЕ ПІДТРИМУЄТЬСЯ'}</p>
          <p className="text-red-400 mt-2">⚠ Too many requests!</p>
        </>
      ),

      // ============================================
      // 20. HTTP HEADER INJECTION (ОНОВЛЕНО)
      // ============================================
      'header-inject': () => (
        <>
          <p>SERVER TYPE: {systemInfo.serverType}</p>
          <p>WAF: {systemInfo.wafEnabled ? 'ENABLED' : 'DISABLED'}</p>
        </>
      ),

      // ============================================
      // 21. BRUTE FORCE PIN (НОВИЙ)
      // ============================================
      'brute-pin': () => {
        const currentStage = systemInfo.currentStage;
        const stageData = systemInfo.stages[currentStage];
        
        return (
          <>
            <p className="text-lg font-bold">ЕТАП {currentStage + 1} / 3</p>
            <div className="my-3 p-3 bg-green-900 border border-green-500">
              <p className="text-center text-2xl font-bold">ДИСПЛЕЙ: {stageData.display}</p>
            </div>
            <p className="mb-2">PIN-КОДИ (позиції 1-4):</p>
            <div className="grid grid-cols-4 gap-2">
              {stageData.pins.map((pin, idx) => (
                <button
                  key={idx}
                  onClick={() => onInputChange(idx.toString())}
                  className={`p-3 border-2 font-bold text-sm ${
                    input === idx.toString()
                      ? 'border-yellow-400 bg-yellow-900'
                      : 'border-green-700 bg-black hover:border-green-500'
                  }`}
                >
                  <div className="text-[10px] text-gray-400">Поз. {idx + 1}</div>
                  <div className="text-lg">{pin}</div>
                </button>
              ))}
            </div>
            {systemInfo.stage1Choice && (
              <div className="mt-3 text-[9px] text-blue-300">
                <p>📝 Етап 1: позиція {systemInfo.stage1Choice.position + 1}, 
                   значення {systemInfo.stage1Choice.value}, 
                   дисплей {systemInfo.stage1Choice.display}</p>
              </div>
            )}
            {systemInfo.stage2Choice && (
              <div className="mt-1 text-[9px] text-blue-300">
                <p>📝 Етап 2: позиція {systemInfo.stage2Choice.position + 1}, 
                   значення {systemInfo.stage2Choice.value}, 
                   дисплей {systemInfo.stage2Choice.display}</p>
              </div>
            )}
          </>
        );
      },

      // ============================================
      // 22. COOKIE-ЛАНЦЮГ (НОВИЙ)
      // ============================================
      'cookie-chain': () => {
        const currentWave = systemInfo.currentWave;
        const waveData = systemInfo.waves[currentWave];
        
        return (
          <>
            <p className="text-lg font-bold">ХВИЛЯ {currentWave + 1} / 3</p>
            <div className="my-3 p-3 bg-blue-900 border border-blue-500">
              <p className="text-[10px] mb-1">COOKIE #{currentWave + 1}:</p>
              <p className="break-all text-[9px]">{waveData.header}</p>
            </div>
            {systemInfo.changedFields && systemInfo.changedFields.length > 0 && (
              <div className="mt-2 text-[9px] text-yellow-300">
                <p>📝 Змінені поля: {systemInfo.changedFields.join(', ')}</p>
              </div>
            )}
          </>
        );
      }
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
            {challenge.category !== 'brute-pin' && (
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
            )}

            {/* Для brute-pin кнопка окремо */}
            {challenge.category === 'brute-pin' && (
              <div className="pt-2">
                <button
                  onClick={onSubmit}
                  disabled={!input}
                  className="w-full mt-2 bg-[#00ff88] text-black font-bold py-2 px-4 text-[10px] tracking-[0.15em] border-2 border-black active:translate-y-[1px] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ПІДТВЕРДИТИ ВИБІР
                </button>
              </div>
            )}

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