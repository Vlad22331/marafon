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

  // Лейбл над полем вводу
  const getInputLabel = (category) => {
    const labels = {
      'jwt-escalation': 'ОПИШИ ЗМІНИ В JWT (HEADER/PAYLOAD):',
      'session-chain': 'ОБЕРИ ПОЗИЦІЮ ТОКЕНА (1–4):',
      'sql-matrix': 'ВВЕДИ SQL PAYLOAD ДЛЯ ПАРОЛЯ:',
      'waf-adaptive': 'ОБЕРИ ДІЮ АТАКИ (натисни кнопку нижче):',
      'log-traversal': 'ВВЕДИ ШЛЯХ ДО ФАЙЛУ ЛОГІВ:',
      'crypto-tls': 'ВВЕДИ ОБЧИСЛЕНИЙ XOR-КЛЮЧ (0–255):',
      'race-scheduler': 'ВВЕДИ ЧАС НАТИСКАННЯ STOP (мс):',
      'deps-supply': 'ВВЕДИ ВІДПОВІДЬ (КОМПОНЕНТ / PIPELINE):',
      'ssrf-builder': 'ВВЕДИ ЗІБРАНИЙ SSRF URL:',
      'logging-policy': 'ВВЕДИ КОНФІГ ЛОГІВ (у потрібному форматі):'
    };
    return labels[category] || 'ВВЕДИ ВІДПОВІДЬ:';
  };

  // Маленька текстова підказка по формату
  const getInputHint = (category) => {
    switch (category) {
      case 'jwt-escalation':
        return 'Відредагуй JSON header/payload: змінюй alg/role/isAdmin/exp прямо в структурі, а не просто словами.';
      case 'sql-matrix':
        return 'Повний payload одним рядком, з лапками та коментарем. Напр.: admin\' OR \'1\'=\'1\'--';
      case 'log-traversal':
        return 'Тільки шлях (без домену). Крапки — в URL-encoding, напр.: %2e%2e/%2e%2e/…';
      case 'crypto-tls':
        return 'Тільки число від 0 до 255 — розрахований XOR-ключ.';
      case 'race-scheduler':
        return 'Тільки число в мілісекундах, напр.: 1234.';
      case 'deps-supply':
        if (systemInfo.mode === 'component') {
          return 'Натисни на потрібну залежність вище або введи її вручну (наприклад: xstream 1.4.13).';
        }
        if (systemInfo.mode === 'pipeline') {
          return 'Формат: кроки через ">". Напр.: checkout>build>download-binary>verify-signature>deploy';
        }
        return null;
      case 'logging-policy':
        return 'Формат: подія=РІВЕНЬ[+ALERT]; … Напр.: login_fail=WARN;sql_error=ERROR+ALERT';
      case 'ssrf-builder':
        return 'Повний URL, напр.: http://169.254.169.254/latest/meta-data/ або інший згідно мануалу.';
      default:
        return null;
    }
  };

  // Додаткові кнопки/контроли для деяких модулів (перед полем вводу)
  // ВАЖЛИВО: тут немає нічого, що дає готову відповідь простим “натисни всі кнопки”.
  const renderQuickControls = () => {
    const cat = challenge.category;

    // SQL MATRIX — готові payload-и, але завжди використовується тільки ОСТАННІЙ вибраний
    if (cat === 'sql-matrix') {
      const payloads = [
        "admin' OR '1'='1'--",
        "admin' OR '1'='1'#",
        "admin'; WAITFOR DELAY '0:0:3'--",
        "' OR 1=1--"
      ];
      return (
        <div className="mb-2 text-[9px]">
          <p className="text-green-300">
            Швидкі payload-и (натисни, щоб ПІДСТАВИТИ, а не додати):
          </p>
          <div className="mt-1 grid grid-cols-1 sm:grid-cols-2 gap-1">
            {payloads.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onInputChange(p)}
                className="border border-green-700 px-2 py-1 bg-black hover:border-green-400 text-left truncate"
                title={p}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      );
    }

    // DEPENDENCY (режим component) — вибір ОДНІЄЇ залежності
    if (cat === 'deps-supply' && systemInfo.mode === 'component') {
      // самі кнопки рендеримо в системній інфі (щоб бачити список),
      // тут додаткових контролів не треба
      return null;
    }

    return null;
  };

  // Системна інформація
  const renderSystemInfo = () => {
    const { category } = challenge;

    const infoMap = {
      // 1. JWT: ЕСКАЛАЦІЯ РОЛІ
      'jwt-escalation': () => (
        <>
          <p>SERVER PROFILE: {systemInfo.profile}</p>
          {systemInfo.serverId && <p>SERVER ID: {systemInfo.serverId}</p>}

          {systemInfo.header && (
            <>
              <p className="mt-2">JWT HEADER:</p>
              <pre className="bg-black border border-green-800 p-2 overflow-x-auto text-[8px] whitespace-pre-wrap">
                {systemInfo.header}
              </pre>
            </>
          )}

          {systemInfo.payload && (
            <>
              <p className="mt-2">JWT PAYLOAD:</p>
              <pre className="bg-black border border-green-800 p-2 overflow-x-auto text-[8px] whitespace-pre-wrap">
                {systemInfo.payload}
              </pre>
            </>
          )}

          <div className="mt-2 text-[9px]">
            {systemInfo.algorithm && <p>АЛГОРИТМ: {systemInfo.algorithm}</p>}
            {systemInfo.hasKid && <p>Поле "kid": ТАК</p>}
            {systemInfo.hasExp && <p>Поле "exp": ТАК</p>}
          </div>
        </>
      ),

// 2. ЛАНЦЮГ СЕСІЙ (МОДУЛЬ НА ПАМʼЯТЬ) — БЕЗ ІСТОРІЇ
'session-chain': () => {
  const currentStage = systemInfo.currentStage || 1; // 1..5
  const stages = systemInfo.stages || [];
  const stageData =
    stages[currentStage - 1] || { display: '?', tokens: [0, 0, 0, 0] };

  return (
    <>
      <p className="text-lg font-bold">
        ЕТАП {currentStage} / {stages.length || 5}
      </p>

      <div className="my-3 p-3 bg-green-900 border border-green-500">
        <p className="text-center text-2xl font-bold">
          ДИСПЛЕЙ: {stageData.display}
        </p>
      </div>

      <p className="mb-2 text-[10px]">ТОКЕНИ (позиції 1–4):</p>
      <div className="grid grid-cols-4 gap-2 mb-2">
        {(stageData.tokens || []).map((token, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onInputChange(idx.toString())}
            className={`p-3 border-2 font-bold text-sm ${
              input === idx.toString()
                ? 'border-yellow-400 bg-yellow-900'
                : 'border-green-700 bg-black hover:border-green-500'
            }`}
          >
            <div className="text-[9px] text-gray-400">Поз. {idx + 1}</div>
            <div className="text-lg">{token}</div>
          </button>
        ))}
      </div>
    </>
  );
},


      // 3. SQL INJECTION: МАТРИЦЯ ЛОГІНУ
      'sql-matrix': () => (
        <>
          {systemInfo.database && <p>DATABASE: {systemInfo.database}</p>}
          <p>BACKEND: {systemInfo.backend}</p>
          <p>WAF MODE: {systemInfo.wafMode}</p>
          {systemInfo.serverId && <p>SERVER ID: {systemInfo.serverId}</p>}
        </>
      ),

      // 4. АДАПТИВНА АТАКА WAF
      'waf-adaptive': () => (
        <>
          <p>WAF PROFILE: {systemInfo.profile}</p>
          <p>STRIKES: {systemInfo.strikes}</p>
          <p className="mt-2">
            ПОТОЧНА РЕАКЦІЯ WAF/БЕКЕНДУ:{' '}
            <span className="font-bold">{systemInfo.signal}</span>
          </p>
          <p className="mt-2 text-[9px] text-green-300">
            Доступні дії: OBFUSCATE, SWITCH VECTOR, LOW &amp; SLOW, CHAIN
          </p>

          <div className="mt-2 grid grid-cols-2 gap-2 text-[9px]">
            {['OBFUSCATE', 'SWITCH VECTOR', 'LOW & SLOW', 'CHAIN'].map(
              (action) => (
                <button
                  key={action}
                  type="button"
                  onClick={() => onInputChange(action)}
                  className={`border px-2 py-1 ${
                    input === action
                      ? 'border-yellow-400 bg-yellow-900'
                      : 'border-green-700 bg-black hover:border-green-500'
                  }`}
                >
                  {action}
                </button>
              )
            )}
          </div>
        </>
      ),

      // 5. LOG VIEWER: DIRECTORY TRAVERSAL
      'log-traversal': () => (
        <>
          <p>ОС: {systemInfo.os}</p>
          <p>ENV: {systemInfo.env}</p>
          {systemInfo.basePath && <p>ПОТОЧНИЙ КАТАЛОГ: {systemInfo.basePath}</p>}
          {systemInfo.secretId != null && (
            <p className="mt-1 text-yellow-300 text-[9px]">
              Цільовий файл: secret-{systemInfo.secretId}.cfg
            </p>
          )}
        </>
      ),

      // 6. CRYPTO/TLS
      'crypto-tls': () => (
        <>
          <p>SERVER ID: {systemInfo.serverId}</p>
          <p>REGION: {systemInfo.region}</p>
          {systemInfo.profile && <p>TLS PROFILE: {systemInfo.profile}</p>}
          <p className="mt-2 text-[9px] text-green-300">
            Обчисли XOR-ключ по SERVER ID і REGION та введи його значення (0–255).
          </p>
        </>
      ),

      // 7. RACE CONDITION
      'race-scheduler': () => (
        <>
          <p>JOB ID: {systemInfo.jobId}</p>
          <p>DIFFICULTY: {systemInfo.difficulty}</p>
          <p>BASE OFFSET: {systemInfo.baseOffset} мс</p>
          <p className="mt-2 text-[9px] text-green-300">
            Визнач вікно гонки за JOB ID та DIFFICULTY. Введи час (мс), коли ти натиснув STOP.
          </p>
        </>
      ),

      // 8. DEPENDENCY & SUPPLY CHAIN
      'deps-supply': () => (
        <>
          {systemInfo.vulnId && <p>VULN ID: {systemInfo.vulnId}</p>}
          {systemInfo.mode && <p>РЕЖИМ: {systemInfo.mode}</p>}

          {systemInfo.dependencies && systemInfo.dependencies.length > 0 && (
            <div className="mt-2">
              <p>ЗАЛЕЖНОСТІ (натисни, щоб підставити в поле):</p>
              <ul className="mt-1 grid grid-cols-1 gap-1 text-[9px]">
                {systemInfo.dependencies.map((dep, idx) => (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() => onInputChange(dep)}
                      className={`w-full text-left px-2 py-1 border ${
                        input === dep
                          ? 'border-yellow-400 bg-yellow-900'
                          : 'border-green-700 bg-black hover:border-green-500'
                      }`}
                    >
                      {dep}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {systemInfo.pipeline && systemInfo.pipeline.length > 0 && (
            <div className="mt-2">
              <p>PIPELINE КРОКИ:</p>
              <p className="text-[9px]">
                {systemInfo.pipeline.join(' → ')}
              </p>
            </div>
          )}
        </>
      ),

      // 9. SSRF
      'ssrf-builder': () => (
        <>
          <p>NETWORK PROFILE: {systemInfo.networkProfile}</p>
          <p>FIREWALL MODE: {systemInfo.firewallMode}</p>
          {systemInfo.allowedProtocols && (
            <p>ДОЗВОЛЕНІ ПРОТОКОЛИ: {systemInfo.allowedProtocols.join(', ')}</p>
          )}
          {systemInfo.notes && (
            <p className="mt-2 text-[9px] text-green-300">{systemInfo.notes}</p>
          )}
        </>
      ),

      // 10. POLICY LOGGING
      'logging-policy': () => (
        <>
          <p>POLICY ID: {systemInfo.policyId}</p>
          {systemInfo.scenario && (
            <>
              <p className="mt-2">СЦЕНАРІЙ АТАК:</p>
              <pre className="bg-black border border-yellow-800 p-2 overflow-x-auto text-[8px] whitespace-pre-wrap">
                {systemInfo.scenario}
              </pre>
            </>
          )}
          {systemInfo.events && systemInfo.events.length > 0 && (
            <div className="mt-2">
              <p>ДОСТУПНІ ПОДІЇ:</p>
              <ul className="list-disc ml-4 text-[9px]">
                {systemInfo.events.map((ev, idx) => (
                  <li key={idx}>{ev}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      )
    };

    const renderer = infoMap[category];
    return renderer ? renderer() : <p>Невідома категорія</p>;
  };

  const category = challenge.category;
  const isMultiline = category === 'jwt-escalation';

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

            {/* Input area: всі, крім session-chain */}
            {category !== 'session-chain' && (
              <div className="pt-2 text-[10px]">
                <div className="mb-3">
                  <div className="mb-1">
                    {getInputLabel(category)}
                  </div>

                  {/* Швидкі кнопки / контролі (тільки там, де не дають готову відповідь натисканням усіх) */}
                  {renderQuickControls()}

                  {/* Підказка по формату */}
                  {getInputHint(category) && (
                    <div className="mb-1 text-[9px] text-green-400">
                      {getInputHint(category)}
                    </div>
                  )}

                  {isMultiline ? (
                    <textarea
                      value={input}
                      onChange={(e) => onInputChange(e.target.value)}
                      className="w-full bg-black border border-green-700 px-2 py-1 text-[#00ff88] focus:outline-none focus:border-[#00ff88] min-h-[72px]"
                      placeholder="Скопіюй header/payload і відредагуй поля згідно мануалу..."
                    />
                  ) : (
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => onInputChange(e.target.value)}
                      className="w-full bg-black border border-green-700 px-2 py-1 text-[#00ff88] focus:outline-none focus:border-[#00ff88]"
                      placeholder="Ввід хакера..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          onSubmit();
                        }
                      }}
                    />
                  )}
                </div>

                <button
                  onClick={onSubmit}
                  className="w-full mt-2 bg-[#00ff88] text-black font-bold py-2 px-4 text-[10px] tracking-[0.15em] border-2 border-black active:translate-y-[1px]"
                >
                  ВИКОНАТИ
                </button>
              </div>
            )}

            {/* Для session-chain свій режим підтвердження */}
            {category === 'session-chain' && (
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
