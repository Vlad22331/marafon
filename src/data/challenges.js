// src/data/challenges.js
import { generateSerial, randomFrom } from '../utils/helpers';

export const FULL_CHALLENGES = [
  // ============================================
  // 1. JWT: ЕСКАЛАЦІЯ РОЛІ (середній)
  // ============================================
  {
    id: 'jwt-escalation-1',
    category: 'jwt-escalation',
    difficulty: 2, // 1 = easy, 2 = medium, 3 = hard
    title: 'JWT: ескалація ролі',
    description:
      'Сконструюй JWT так, щоб отримати роль admin, використовуючи слабкі налаштування перевірки підпису.',
    generateSystem: () => {
      const profile = randomFrom(['STRICT', 'BALANCED', 'LEGACY']);
      const serverId = generateSerial();

      // Вибираємо алгоритм під профіль (тільки для відображення)
      let algorithm = 'RS256';
      if (profile === 'BALANCED') algorithm = 'HS256';

      const hasExp = randomFrom([true, false]);
      const hasKid = algorithm === 'RS256';

      const headerObj = {
        alg: algorithm,
        typ: 'JWT'
      };
      if (hasKid) headerObj.kid = 'key-main';

      const payloadObj = {
        sub: 'user123',
        role: 'user'
      };
      if (hasExp) payloadObj.exp = 1735689600;
      payloadObj.isAdmin = false;

      return {
        profile,
        serverId,
        algorithm,
        hasExp,
        hasKid,
        header: JSON.stringify(headerObj, null, 2),
        payload: JSON.stringify(payloadObj, null, 2),
        expectedKid: hasKid ? 'key-main' : null,
        requireExpBoost: profile === 'BALANCED' && hasExp
      };
    }
  },

  // ============================================
  // 2. ЛАНЦЮГ СЕСІЙ (МОДУЛЬ НА ПАМʼЯТЬ, важкий)
  // ============================================
  {
    id: 'session-chain-1',
    category: 'session-chain',
    difficulty: 3, // важкий — тільки з 3 рівня
    title: 'Ланцюг сесій',
    description:
      'Пройди кілька етапів сесій, запамʼятовуючи вибрані токени та позиції.',
    generateSystem: () => {
      // ОДНА базова четвірка токенів для всього модуля
      const baseTokens = [
        Math.floor(10 + Math.random() * 90),
        Math.floor(10 + Math.random() * 90),
        Math.floor(10 + Math.random() * 90),
        Math.floor(10 + Math.random() * 90)
      ];

      const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

      const stages = [];
      // Завжди 5 етапів, як у мануалі
      for (let i = 0; i < 5; i++) {
        const display = randomFrom([1, 2, 3, 4]);
        // На кожному етапі — та сама четвірка значень, але в іншому порядку
        const tokens = shuffle(baseTokens);
        stages.push({ display, tokens });
      }

      return {
        stages, // [{ display, tokens[4] }, ...]
        currentStage: 1, // 1..5
        history: {} // буде заповнюватися у грі: {1:{position,value,display}, ...}
      };
    }
  },

  // ============================================
  // 3. SQL INJECTION: МАТРИЦЯ ЛОГІНУ (простий)
  // ============================================
  {
    id: 'sql-matrix-1',
    category: 'sql-matrix',
    difficulty: 1,
    title: 'SQL Injection: матриця логіну',
    description:
      'Підбери payload для пароля залежно від типу БД та режиму WAF.',
    generateSystem: () => ({
      backend: randomFrom(['MySQL', 'PostgreSQL', 'MSSQL']),
      wafMode: randomFrom(['STRICT', 'BALANCED', 'LEGACY']),
      database: randomFrom([
        'UserAuth_v2.3',
        'AccountsDB_1.9',
        'LegacyUsers_0.8'
      ]),
      serverId: generateSerial()
    })
  },

  // ============================================
  // 4. АДАПТИВНА АТАКА WAF (важкий)
  // ============================================
  {
    id: 'waf-adaptive-1',
    category: 'waf-adaptive',
    difficulty: 3,
    title: 'Адаптивна атака WAF',
    description:
      'Підбери правильну тактику атаки відповідно до реакції WAF.',
    generateSystem: () => ({
      profile: randomFrom(['STRICT', 'BALANCED', 'LEGACY']),
      strikes: randomFrom([0, 1, 2]),
      // Один крок "Саймона" за спробу
      signal: randomFrom([
        '403 BLOCK',
        '500 ERROR',
        'REDIRECT CAPTCHA',
        'NORMAL 200'
      ])
    })
  },

  // ============================================
  // 5. LOG VIEWER: DIRECTORY TRAVERSAL (середній)
  // ============================================
  {
    id: 'log-traversal-1',
    category: 'log-traversal',
    difficulty: 2,
    title: 'Log Viewer: directory traversal',
    description:
      'Сконструюй шлях до секретного файлу через обхід директорій.',
    generateSystem: () => {
      const os = randomFrom(['Linux', 'Windows']);
      const env = randomFrom(['dev', 'stage', 'prod']);
      const secretId = randomFrom([1, 3, 5, 7, 9]);

      return {
        os,
        env,
        secretId,
        basePath:
          os === 'Linux'
            ? '/var/www/app/logs/viewer/'
            : 'C:\\inetpub\\app\\logs\\viewer\\'
      };
    }
  },

  // ============================================
  // 6. CRYPTO/TLS ЛАБОРАТОРІЯ (середній)
  // ============================================
  {
    id: 'crypto-tls-1',
    category: 'crypto-tls',
    difficulty: 2,
    title: 'Crypto/TLS лабораторія',
    description:
      'Обчисли XOR-ключ на основі SERVER ID та REGION.',
    generateSystem: () => ({
      serverId: generateSerial(),
      region: randomFrom(['EU', 'US', 'APAC']),
      // Профіль TLS поки лише для відображення
      profile: randomFrom(['LEGACY', 'COMPAT', 'MODERN'])
    })
  },

  // ============================================
  // 7. RACE CONDITION: ПЛАНУВАЛЬНИК (важкий)
  // ============================================
  {
    id: 'race-scheduler-1',
    category: 'race-scheduler',
    difficulty: 3,
    title: 'Race Condition: планувальник',
    description: 'Вирахуй час вікна гонки й зупини процес у правильний момент.',
    generateSystem: () => ({
      jobId: String(Math.floor(1000 + Math.random() * 9000)), // 4-значний ID
      difficulty: randomFrom(['EASY', 'NORMAL', 'HARD']),
      baseOffset: randomFrom([100, 200, 300, 400, 500]),
      tolerance: 100 // тепер похибка 100 мс
    })
  },


  // ============================================
  // 8. DEPENDENCY & SUPPLY CHAIN SCANNER (середній)
  // ============================================
  {
    id: 'deps-supply-1',
    category: 'deps-supply',
    difficulty: 2,
    title: 'Dependency & Supply Chain Scanner',
    description:
      'Знайди вразливу залежність або небезпечний порядок кроків CI/CD.',
    generateSystem: () => {
      // Два типи сценаріїв: тільки компонент або тільки pipeline
      const scenarioType = randomFrom(['component', 'pipeline']);

      if (scenarioType === 'component') {
        const dependencies = [
          'auth-lib 2.3.1',
          'templater 4.5.2',
          'xstream 1.4.13',
          'spring-boot 2.5.0'
        ];
        // Припустимо, що вразливий саме xstream 1.4.13
        const expectedComponent = 'xstream 1.4.13';

        return {
          mode: 'component',
          vulnId: 'VULN-XML-STREAM-001',
          dependencies,
          pipeline: [],
          expectedComponent
        };
      }

      // Сценарій з pipeline
      const pipelineSteps = [
        'checkout',
        'build',
        'download-binary',
        'verify-signature',
        'deploy'
      ];

      return {
        mode: 'pipeline',
        vulnId: 'VULN-SUPPLY-001',
        dependencies: [],
        pipeline: pipelineSteps,
        // Очікуємо, що гравець введе кроки в такому форматі
        expectedPipeline:
          'checkout>build>download-binary>verify-signature>deploy'
      };
    }
  },

  // ============================================
  // 9. SSRF: КОНСТРУКТОР ЗАПИТІВ (простий)
  // ============================================
  {
    id: 'ssrf-builder-1',
    category: 'ssrf-builder',
    difficulty: 1,
    title: 'SSRF: конструктор запитів',
    description:
      'Сконструюй URL, який дістанеться внутрішнього ресурсу, обходячи фаєрвол.',
    generateSystem: () => {
      // Кілька заготовлених сценаріїв
      const scenarios = [
        {
          networkProfile: 'INTERNAL',
          firewallMode: 'STRICT',
          allowedProtocols: ['http'],
          expectedUrl: 'http://169.254.169.254/latest/meta-data/',
          notes: 'Доступ до metadata-сервісу всередині хмари.'
        },
        {
          networkProfile: 'INTERNAL',
          firewallMode: 'RELAXED',
          allowedProtocols: ['http'],
          expectedUrl: 'http://127.0.0.1:8080/admin',
          notes: 'Локальний admin-порт додатку.'
        },
        {
          networkProfile: 'EXTERNAL',
          firewallMode: 'STRICT',
          allowedProtocols: ['http', 'https'],
          expectedUrl: 'http://external.com@127.0.0.1/secret',
          notes: 'Обхід фільтра через user@host форму.'
        }
      ];

      return randomFrom(scenarios);
    }
  },

  // ============================================
  // 10. ПОЛІТИКА ЛОГІВ ТА АЛЕРТІВ (простий)
  // ============================================
  {
    id: 'logging-policy-1',
    category: 'logging-policy',
    difficulty: 1,
    title: 'Політика логів та алертів',
    description:
      'Налаштуй логування та алерти так, щоб атака не пройшла непоміченою.',
    generateSystem: () => {
      // Два прості сценарії з фіксованими відповідями
      const scenarios = [
        {
          policyId: 'POLICY-A',
          scenario: `Атакувальник перебирає паролі (login_fail), потім робить SQL інʼєкцію (sql_error).
Потрібно, щоб обидва етапи були помітні та підняли тривогу.`,
          events: ['login_fail', 'sql_error'],
          // Формат умовний, але стабільний: event=LEVEL[+ALERT]
          expectedConfig: 'login_fail=WARN;sql_error=ERROR+ALERT'
        },
        {
          policyId: 'POLICY-B',
          scenario: `Атакувальник намагається обійти WAF (waf_block), потім виконує SSRF (ssrf_attempt).
SSRF має завжди викликати ALARM.`,
          events: ['waf_block', 'ssrf_attempt'],
          expectedConfig: 'waf_block=WARN;ssrf_attempt=ERROR+ALERT'
        }
      ];

      return randomFrom(scenarios);
    }
  }
];

// --------------------------------------------
// ЛОГІКА РІВНІВ
// --------------------------------------------

const LEVEL_CONFIG = {
  1: { count: 3, maxDifficulty: 1 }, // тільки прості, 3 задачі
  2: { count: 5, maxDifficulty: 2 }, // прості + середні, 5 задач
  3: { count: 7, maxDifficulty: 3 }  // всі включно з важкими, 7 задач
};

export function getChallengesForLevel(level = 1) {
  const cfg = LEVEL_CONFIG[level] || LEVEL_CONFIG[1];

  const pool = FULL_CHALLENGES.filter(
    (ch) => (ch.difficulty || 1) <= cfg.maxDifficulty
  );

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, cfg.count);
}

// Залишаємо стару функцію для сумісності (якщо десь ще використовується)
export function getRandomChallenges(count = 5) {
  const shuffled = [...FULL_CHALLENGES].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function getChallengeById(id) {
  return FULL_CHALLENGES.find((c) => c.id === id) || null;
}
