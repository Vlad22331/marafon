// src/components/HackerView.jsx
import React, { useState, useEffect, useRef } from 'react';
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

  // Локальний таймер для модуля RACE CONDITION
  const [raceTime, setRaceTime] = useState(0);      // реальний час з START
  const [raceRunning, setRaceRunning] = useState(false);
  const raceStartRef = useRef(null);

  // Значення, яке показуємо гравцю (0–999 мс, циклічно)
  const displayRaceTime = Math.floor(raceTime % 1000);

  // При зміні завдання — скидаємо стан race-модуля
  useEffect(() => {
    setRaceRunning(false);
    setRaceTime(0);
    raceStartRef.current = null;
  }, [challenge?.id]);

  // Анімація таймера для race-scheduler (сповільнена, циклічна 0–999)
  useEffect(() => {
    if (!raceRunning || !challenge || challenge.category !== 'race-scheduler') return;

    const start = performance.now();
    raceStartRef.current = start;
    let frameId;

    // Швидкість таймера:
    // 1.0  → повний оберт ~1 c
    // 0.5  → ~2 c
    // 0.3  → ~3.3 c  (те, що стоїть зараз)
    const SPEED = 0.3;

    const loop = (now) => {
      const elapsed = (now - start) * SPEED;
      setRaceTime(elapsed);          // далі в UI показуємо elapsed % 1000
      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [raceRunning, challenge?.id]);


  const handleRaceStart = () => {
    if (!challenge || challenge.category !== 'race-scheduler') return;
    setRaceTime(0);
    raceStartRef.current = null;
    setRaceRunning(true);
  };

  const handleRaceStop = () => {
    if (!challenge || challenge.category !== 'race-scheduler') return;
    if (!raceRunning) return;
    setRaceRunning(false);

    // Враховуємо циклічність: 0–999 мс
    const finalTime = Math.round(raceTime % 1000);

    // Зберігаємо в input (для відображення в DevTools/відлагодження)
    onInputChange(String(finalTime));
    // Передаємо час у handleSubmit як override-значення
    onSubmit(finalTime);
  };

  // Маппінг категорій на текст для поля вводу
  const getInputLabel = (category) => {
    const labels = {
      'jwt-escalation': 'ВВЕДИ ЗМІНЕНИЙ JWT (HEADER/PAYLOAD):',
      'session-chain': 'ОБЕРИ ПОЗИЦІЮ ТОКЕНА (1–4):',
      'sql-matrix': 'ВВЕДИ SQL PAYLOAD ДЛЯ ПАРОЛЯ:',
      'waf-adaptive': 'ОБЕРИ ДІЮ АТАКИ (OBFUSCATE / SWITCH VECTOR / LOW & SLOW / CHAIN):',
      'log-traversal': 'ВВЕДИ ШЛЯХ ДО ФАЙЛУ ЛОГІВ:',
      'crypto-tls': 'ВВЕДИ ОБЧИСЛЕНИЙ XOR-КЛЮЧ (0–255):',
      'race-scheduler': 'НАТИСНИ START, А ПОТІМ STOP У ПРАВИЛЬНИЙ МОМЕНТ:',
      'deps-supply': 'ВВЕДИ ВІДПОВІДЬ (КОМПОНЕНТ / PIPELINE):',
      'ssrf-builder': 'ВВЕДИ ЗІБРАНИЙ SSRF URL:',
      'logging-policy': 'ВВЕДИ КОНФІГ ЛОГІВ (у потрібному форматі):'
    };
    return labels[category] || 'ВВЕДИ ВІДПОВІДЬ:';
  };

  // Рендеринг системної інформації залежно від категорії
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

      // 2. ЛАНЦЮГ СЕСІЙ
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

      // 6. CRYPTO/TLS ЛАБОРАТОРІЯ
      'crypto-tls': () => (
        <>
          <p>SERVER ID: {systemInfo.serverId}</p>
          <p>REGION: {systemInfo.region}</p>
          {systemInfo.profile && <p>TLS PROFILE: {systemInfo.profile}</p>}
          <p className="mt-2 text-[9px] text-green-300">
            Обчисли XOR-ключ по SERVER ID і REGION за мануалом і введи значення
            (0–255).
          </p>
        </>
      ),

      // 7. RACE CONDITION: ПЛАНУВАЛЬНИК
      'race-scheduler': () => (
        <>
          <p>JOB ID: {systemInfo.jobId}</p>
          <p>DIFFICULTY: {systemInfo.difficulty}</p>
          <p>BASE OFFSET: {systemInfo.baseOffset} мс</p>

          <div className="mt-3 flex items-center gap-3">
            <div className="px-2 py-1 border border-green-700 inline-flex items-baseline gap-2">
              <span className="text-[9px] text-gray-300">Таймер</span>
              <span className="text-lg font-bold">
                {displayRaceTime}{' '}
                <span className="text-[9px]">мс</span>
              </span>
              {raceRunning && (
                <span className="text-[9px] text-green-300 ml-1">▶</span>
              )}
            </div>
            <div className="flex gap-2 text-[9px]">
              <button
                type="button"
                onClick={handleRaceStart}
                disabled={raceRunning}
                className={`px-3 py-1 border-2 font-bold ${
                  raceRunning
                    ? 'border-gray-600 text-gray-500'
                    : 'border-green-700 bg-black hover:border-green-500'
                }`}
              >
                START
              </button>
              <button
                type="button"
                onClick={handleRaceStop}
                disabled={!raceRunning}
                className={`px-3 py-1 border-2 font-bold ${
                  !raceRunning
                    ? 'border-gray-600 text-gray-500'
                    : 'border-red-700 bg-black hover:border-red-500'
                }`}
              >
                STOP
              </button>
            </div>
          </div>

          <p className="mt-2 text-[9px] text-green-300">
            Таймер рахує від 0 до 999 мс і циклічно повертається до 0.
            Обчисли вікно гонки за JOB ID та DIFFICULTY (по модулю 1000) і
            натисни STOP, коли таймер, на твою думку, потрапляє у це вікно.
          </p>
        </>
      ),

      // 8. DEPENDENCY & SUPPLY CHAIN SCANNER
      'deps-supply': () => (
        <>
          {systemInfo.vulnId && <p>VULN ID: {systemInfo.vulnId}</p>}
          {systemInfo.mode && <p>РЕЖИМ: {systemInfo.mode}</p>}

          {systemInfo.dependencies && systemInfo.dependencies.length > 0 && (
            <div className="mt-2">
              <p>ЗАЛЕЖНОСТІ:</p>
              <ul className="list-disc ml-4 text-[9px]">
                {systemInfo.dependencies.map((dep, idx) => (
                  <li key={idx}>{dep}</li>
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

      // 9. SSRF: КОНСТРУКТОР ЗАПИТІВ
      'ssrf-builder': () => (
        <>
          <p>NETWORK PROFILE: {systemInfo.networkProfile}</p>
          <p>FIREWALL MODE: {systemInfo.firewallMode}</p>
          {systemInfo.allowedProtocols && (
            <p>ДОЗВОЛЕНІ ПРОТОКОЛИ: {systemInfo.allowedProtocols.join(', ')}</p>
          )}
          {systemInfo.notes && (
            <p className="mt-2 text-[9px] text-green-300">
              {systemInfo.notes}
            </p>
          )}
        </>
      ),

      // 10. ПОЛІТИКА ЛОГІВ ТА АЛЕРТІВ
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

            {/* Input area (усі, крім session-chain та race-scheduler) */}
            {challenge.category !== 'session-chain' &&
              challenge.category !== 'race-scheduler' && (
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
                    onClick={() => onSubmit()}
                    className="w-full mt-2 bg-[#00ff88] text-black font-bold py-2 px-4 text-[10px] tracking-[0.15em] border-2 border-black active:translate-y-[1px]"
                  >
                    ВИКОНАТИ
                  </button>
                </div>
              )}

            {/* Для session-chain свій режим підтвердження */}
            {challenge.category === 'session-chain' && (
              <div className="pt-2">
                <button
                  onClick={() => onSubmit()}
                  disabled={!input}
                  className="w-full mt-2 bg-[#00ff88] text-black font-bold py-2 px-4 text-[10px] tracking-[0.15ем] border-2 border-black active:translate-y-[1px] disabled:opacity-50 disabled:cursor-not-allowed"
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
