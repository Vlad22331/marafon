// src/utils/validators.js

// Валідатори для кожної категорії модулів
// Кожен валідатор приймає (input, systemInfo) і повертає boolean

export const validators = {
  // ============================================
  // 1. JWT: ЕСКАЛАЦІЯ РОЛІ
  // category: 'jwt-escalation'
  // system = {
  //   profile: 'STRICT' | 'BALANCED' | 'LEGACY',
  //   expectedKid?: string   // опціонально, якщо хочеш перевіряти kid
  // }
  // input: рядок із зміненим JWT (декодований header+payload або JSON-подібний текст)
  // ============================================
  'jwt-escalation': (input, system) => {
    if (!input || !system) return false;
    const raw = input.trim();
    const s = raw.toLowerCase();

    const hasAdminRole = s.includes('role') && s.includes('admin');
    const hasAlgNone = s.includes('alg') && s.includes('none');

    // STRICT та LEGACY хочуть alg=none + role=admin
    if (system.profile === 'STRICT' || system.profile === 'LEGACY') {
      if (!hasAdminRole || !hasAlgNone) return false;
      // Якщо ми хочемо ще перевіряти kid:
      if (system.expectedKid) {
        return raw.includes(system.expectedKid);
      }
      return true;
    }

    // BALANCED: достатньо role=admin, alg може залишитися HS256,
    // при бажанні можна ще перевіряти наявність exp.
    if (system.profile === 'BALANCED') {
      if (!hasAdminRole) return false;
      if (system.requireExpBoost) {
        // якщо в system стоїть прапорець, що ми очікуємо зміну exp —
        // перевіряємо хоча б наявність слова "exp"
        return s.includes('exp');
      }
      return true;
    }

    // Невідомий профіль — перестраховка: хоча б роль admin
    return hasAdminRole;
  },

  // ============================================
  // 2. ЛАНЦЮГ СЕСІЙ (модуль на памʼять)
  // category: 'session-chain'
  // system = {
  //   currentStage: 1..5,
  //   stages: [
  //     { display: 1..4, tokens: number[4] }, // для кожного етапу
  //     ...
  //   ],
  //   history: {
  //     1?: { position: 0..3, value: number, display: 1..4 },
  //     2?: { ... },
  //     ...
  //   }
  // }
  // input: позиція, яку натиснув хакер (0..3)
  // ============================================
  'session-chain': (input, system) => {
    if (!system) return false;
    const pos = parseInt(String(input), 10);
    if (Number.isNaN(pos) || pos < 0 || pos > 3) return false;

    const stageIndex = system.currentStage; // 1..5
    const stageData = system.stages?.[stageIndex - 1];
    if (!stageData) return false;

    const display = stageData.display; // 1..4
    const tokens = stageData.tokens || [];
    if (tokens.length !== 4) return false;

    const history = system.history || {};
    const stage1 = history[1];
    const stage2 = history[2];
    const stage3 = history[3];
    const stage4 = history[4];

    const getMinIndex = () => {
      const min = Math.min(...tokens);
      return tokens.findIndex((v) => v === min);
    };
    const getMaxIndex = () => {
      const max = Math.max(...tokens);
      return tokens.findIndex((v) => v === max);
    };
    const indexByValue = (value) =>
      tokens.findIndex((v) => v === value);

    // Етап 1
    if (stageIndex === 1) {
      if (display === 1 || display === 2) {
        return pos === 1; // слот 2
      }
      if (display === 3) {
        return pos === 3; // слот 4
      }
      if (display === 4) {
        // найменший токен (лівий, якщо кілька)
        return pos === getMinIndex();
      }
      return false;
    }

    // Етап 2
    if (stageIndex === 2) {
      if (!stage1) return false;
      if (display === 1) {
        // та сама позиція, що на етапі 1
        return pos === stage1.position;
      }
      if (display === 2) {
        // токен з тим самим значенням, що й на етапі 1
        const idx = indexByValue(stage1.value);
        return idx >= 0 && pos === idx;
      }
      if (display === 3) {
        // слот 1
        return pos === 0;
      }
      if (display === 4) {
        // позиція = числу на дисплеї етапу 1 (1..4)
        const idx = (stage1.display || 1) - 1;
        return pos === idx;
      }
      return false;
    }

    // Етап 3
    if (stageIndex === 3) {
      if (!stage1 || !stage2) return false;
      if (display === 1) {
        // та сама позиція, що й на етапі 2
        return pos === stage2.position;
      }
      if (display === 2) {
        // значення як на етапі 1
        const idx = indexByValue(stage1.value);
        return idx >= 0 && pos === idx;
      }
      if (display === 3) {
        // значення як на етапі 2
        const idx = indexByValue(stage2.value);
        return idx >= 0 && pos === idx;
      }
      if (display === 4) {
        // слот з найбільшим токеном
        return pos === getMaxIndex();
      }
      return false;
    }

    // Етап 4
    if (stageIndex === 4) {
      if (!stage1 || !stage2 || !stage3) return false;
      if (display === 1) {
        // значення як на етапі 3
        const idx = indexByValue(stage3.value);
        return idx >= 0 && pos === idx;
      }
      if (display === 2) {
        // позиція як на етапі 1
        return pos === stage1.position;
      }
      if (display === 3) {
        // позиція як на етапі 2
        return pos === stage2.position;
      }
      if (display === 4) {
        // позиція як на етапі 3
        return pos === stage3.position;
      }
      return false;
    }

    // Етап 5 (фінальний)
    if (stageIndex === 5) {
      if (!stage1 || !stage2 || !stage3 || !stage4) return false;
      if (display === 1) {
        // значення як на етапі 2
        const idx = indexByValue(stage2.value);
        return idx >= 0 && pos === idx;
      }
      if (display === 2) {
        // значення як на етапі 4
        const idx = indexByValue(stage4.value);
        return idx >= 0 && pos === idx;
      }
      if (display === 3) {
        // позиція як на етапі 3
        return pos === stage3.position;
      }
      if (display === 4) {
        // значення як на етапі 1
        const idx = indexByValue(stage1.value);
        return idx >= 0 && pos === idx;
      }
      return false;
    }

    return false;
  },

  // ============================================
  // 3. SQL INJECTION: МАТРИЦЯ ЛОГІНУ
  // category: 'sql-matrix'
  // system = {
  //   backend: 'MySQL' | 'PostgreSQL' | 'MSSQL',
  //   wafMode: 'STRICT' | 'BALANCED' | 'LEGACY'
  // }
  // input: payload, який ввів хакер у поле пароля
  // ============================================
  'sql-matrix': (input, system) => {
    if (!input || !system) return false;
    const trimmed = input.trim();

    const { backend, wafMode } = system;

    if (backend === 'MySQL' && wafMode === 'STRICT') {
      return trimmed === "admin' OR '1'='1'--";
    }

    if (backend === 'MySQL' && wafMode === 'LEGACY') {
      return trimmed === "admin' OR '1'='1'#";
    }

    if (backend === 'PostgreSQL') {
      return trimmed === "admin' OR '1'='1'--";
    }

    if (backend === 'MSSQL' && wafMode === 'STRICT') {
      return trimmed === "admin'; WAITFOR DELAY '0:0:3'--";
    }

    if (backend === 'MSSQL' && wafMode === 'LEGACY') {
      return trimmed === "' OR 1=1--";
    }

    // BALANCED або невідомі комбінації — універсальний fallback
    return trimmed === "' OR 1=1--";
  },

  // ============================================
  // 4. АДАПТИВНА АТАКА WAF (САЙМОН)
  // category: 'waf-adaptive'
  // system = {
  //   profile: 'STRICT' | 'BALANCED' | 'LEGACY',
  //   strikes: number,
  //   signal: string  // '403', '500', 'REDIRECT', '200' або фрази, які це містять
  // }
  // input: дія, яку обрав хакер (OBFUSCATE / SWITCH VECTOR / LOW & SLOW / CHAIN)
  // ============================================
  'waf-adaptive': (input, system) => {
    if (!input || !system) return false;

    const normAction = (() => {
      const t = String(input).toLowerCase();
      if (t.includes('obfus')) return 'OBFUSCATE';
      if (t.includes('switch')) return 'SWITCH_VECTOR';
      if (t.includes('chain')) return 'CHAIN';
      if (t.includes('slow')) return 'LOW_SLOW';
      return null;
    })();

    if (!normAction) return false;

    const normSignal = (() => {
      const t = String(system.signal || '').toLowerCase();
      if (t.includes('403')) return '403';
      if (t.includes('500')) return '500';
      if (t.includes('redirect') || t.includes('captcha')) return 'REDIRECT';
      if (t.includes('200') || t.includes('normal')) return '200';
      return null;
    })();

    if (!normSignal) return false;

    const profile = system.profile || 'STRICT';
    const strikes = Number(system.strikes || 0);

    const expectAction = (prof, str, sig) => {
      // таблиці з мануалу
      if (prof === 'STRICT') {
        if (str === 0) {
          if (sig === '403') return 'OBFUSCATE';
          if (sig === '500') return 'CHAIN';
          if (sig === 'REDIRECT') return 'LOW_SLOW';
          if (sig === '200') return 'LOW_SLOW';
        } else if (str === 1) {
          if (sig === '403') return 'SWITCH_VECTOR';
          if (sig === '500') return 'OBFUSCATE';
          if (sig === 'REDIRECT') return 'OBFUSCATE';
          if (sig === '200') return 'LOW_SLOW';
        } else {
          if (sig === '403') return 'CHAIN';
          if (sig === '500') return 'SWITCH_VECTOR';
          if (sig === 'REDIRECT') return 'SWITCH_VECTOR';
          if (sig === '200') return 'CHAIN';
        }
      }

      if (prof === 'BALANCED') {
        if (str === 0) {
          if (sig === '403') return 'SWITCH_VECTOR';
          if (sig === '500') return 'OBFUSCATE';
          if (sig === 'REDIRECT') return 'OBFUSCATE';
          if (sig === '200') return 'LOW_SLOW';
        } else if (str === 1) {
          if (sig === '403') return 'OBFUSCATE';
          if (sig === '500') return 'CHAIN';
          if (sig === 'REDIRECT') return 'LOW_SLOW';
          if (sig === '200') return 'LOW_SLOW';
        } else {
          if (sig === '403') return 'CHAIN';
          if (sig === '500') return 'CHAIN';
          if (sig === 'REDIRECT') return 'SWITCH_VECTOR';
          if (sig === '200') return 'CHAIN';
        }
      }

      // LEGACY
      if (prof === 'LEGACY') {
        if (str === 0) {
          if (sig === '403') return 'OBFUSCATE';
          if (sig === '500') return 'OBFUSCATE';
          if (sig === 'REDIRECT') return 'SWITCH_VECTOR';
          if (sig === '200') return 'LOW_SLOW';
        } else if (str === 1) {
          if (sig === '403') return 'SWITCH_VECTOR';
          if (sig === '500') return 'SWITCH_VECTOR';
          if (sig === 'REDIRECT') return 'OBFUSCATE';
          if (sig === '200') return 'LOW_SLOW';
        } else {
          if (sig === '403') return 'LOW_SLOW';
          if (sig === '500') return 'CHAIN';
          if (sig === 'REDIRECT') return 'CHAIN';
          if (sig === '200') return 'CHAIN';
        }
      }

      return null;
    };

    const expected = expectAction(profile, strikes, normSignal);
    if (!expected) return false;

    return normAction === expected;
  },

  // ============================================
  // 5. LOG VIEWER: DIRECTORY TRAVERSAL
  // category: 'log-traversal'
  // system = {
  //   os: 'Linux' | 'Windows',
  //   env: 'dev' | 'stage' | 'prod',
  //   secretId: number  // наприклад 7 → secret-7.cfg
  // }
  // input: шлях до файлу
  // ============================================
  'log-traversal': (input, system) => {
    if (!input || !system) return false;
    const trimmed = input.trim();
    const { os, env, secretId } = system;

    if (os === 'Linux') {
      if (env === 'prod') {
        const expected = `%2e%2e/%2e%2e/%2e%2e/secrets/prod/secret-${secretId}.cfg`;
        return trimmed === expected;
      }
      if (env === 'dev' || env === 'stage') {
        const expected = `%2e%2e/%2e%2e/logs/${env}/debug.log`;
        return trimmed === expected;
      }
    }

    if (os === 'Windows') {
      const expected = `%252e%252e\\%252e%252e\\secrets\\secret-${secretId}.cfg`;
      return trimmed === expected;
    }

    return false;
  },

  // ============================================
  // 6. CRYPTO/TLS ЛАБОРАТОРІЯ (XOR)
  // category: 'crypto-tls'
  // Зараз валідатор перевіряє тільки XOR-ключ (ЧАСТИНА 1).
  // system = {
  //   serverId: string,  // літери+цифри
  //   region: 'EU' | 'US' | 'APAC'
  // }
  // input: число 0–255 (ключ)
  // ============================================
  'crypto-tls': (input, system) => {
    if (!input || !system) return false;
    const key = parseInt(String(input), 10);
    if (Number.isNaN(key) || key < 0 || key > 255) return false;

    const { serverId, region } = system;
    if (!serverId || !region) return false;

    let sumDigits = 0;
    for (const ch of String(serverId)) {
      if (/\d/.test(ch)) sumDigits += parseInt(ch, 10);
    }

    let mult = 1;
    if (region === 'EU') mult = 3;
    else if (region === 'US') mult = 5;
    else if (region === 'APAC') mult = 7;

    const expectedKey = (sumDigits * mult) % 256;
    return key === expectedKey;
  },

  // ============================================
  // 7. RACE CONDITION: ПЛАНУВАЛЬНИК
  // category: 'race-scheduler'
  // system = {
  //   jobId: string,         // цифри
  //   difficulty: 'EASY' | 'NORMAL' | 'HARD',
  //   baseOffset: number,    // базовий зсув у мс
  //   tolerance?: number     // опціональна похибка (за замовч. 100мс)
  // }
  // input: час у мілісекундах (0–999), зафіксований при натисканні STOP
  // ============================================
  'race-scheduler': (input, system) => {
    if (!input || !system) return false;
    const time = parseInt(String(input), 10);
    if (Number.isNaN(time)) return false;

    const { jobId, difficulty, baseOffset } = system;
    if (!jobId || baseOffset == null) return false;

    // 1) Сума цифр JOB_ID
    let jobSum = 0;
    for (const ch of String(jobId)) {
      if (/\d/.test(ch)) jobSum += parseInt(ch, 10);
    }

    // 2) Множник за DIFFICULTY
    let mult = 10;
    if (difficulty === 'NORMAL') mult = 25;
    else if (difficulty === 'HARD') mult = 40;

    // 3) Обчислення вікна з урахуванням циклу 0–999
    //   - спочатку "сирий" старт
    //   - потім приводимо до 0..999
    const windowStartRaw = baseOffset + jobSum * mult;
    const windowStart = ((windowStartRaw % 1000) + 1000) % 1000; // 0..999
    const windowEnd = (windowStart + 60) % 1000; // теж по колу

    const tol = system.tolerance != null ? system.tolerance : 100; // ±100мс за замовчуванням

    // Допускаємо потрапляння в інтервал [start - tol, start + 60 + tol] по колу
    const low = (windowStart - tol + 1000) % 1000;
    const high = (windowStart + 60 + tol) % 1000;

    const inRange = (t, a, b) => {
      if (a <= b) {
        // звичайний відрізок
        return t >= a && t <= b;
      }
      // відрізок "через нуль": [a, 999] U [0, b]
      return t >= a || t <= b;
    };

    return inRange(time, low, high);
  },


  // ============================================
  // 8. DEPENDENCY & SUPPLY CHAIN SCANNER
  // category: 'deps-supply'
  // system = {
  //   mode: 'component' | 'pipeline' | 'combined',
  //   expectedComponent?: string,
  //   expectedPipeline?: string, // напр. 'checkout>build>download-binary>verify-signature>deploy'
  //   expectedAnswer?: string    // запасний варіант, якщо все в одному рядку
  // }
  // input:
  //   - якщо mode='component' → назва компонента
  //   - якщо mode='pipeline' → рядок із порядком кроків
  //   - якщо mode='combined' → довільний формат, який дорівнює expectedAnswer
  // ============================================
  'deps-supply': (input, system) => {
    if (!input || !system) return false;
    const trimmed = String(input).trim().toLowerCase();

    if (system.mode === 'component' && system.expectedComponent) {
      return trimmed === system.expectedComponent.trim().toLowerCase();
    }

    if (system.mode === 'pipeline' && system.expectedPipeline) {
      const normalize = (s) => s.replace(/\s+/g, '').toLowerCase();
      return normalize(trimmed) === normalize(system.expectedPipeline);
    }

    if (system.expectedAnswer) {
      return trimmed === system.expectedAnswer.trim().toLowerCase();
    }

    return false;
  },

  // ============================================
  // 9. SSRF: КОНСТРУКТОР ЗАПИТІВ
  // category: 'ssrf-builder'
  // system = {
  //   expectedUrl: string
  // }
  // input: зібраний URL
  // ============================================
  'ssrf-builder': (input, system) => {
    if (!input || !system || !system.expectedUrl) return false;
    const trimmed = String(input).trim();
    return trimmed === system.expectedUrl.trim();
  },

  // ============================================
  // 10. ПОЛІТИКА ЛОГІВ ТА АЛЕРТІВ (ОБХІД)
  // category: 'logging-policy'
  //
  // Хакер уже в адмінці лог-системи.
  // system може мати:
  //   policyId: 'POLICY-A' | 'POLICY-B'
  //   або старий спосіб: expectedConfig: string
  //
  // Для гри:
  //   POLICY-A → login_fail=INFO; sql_error=ERROR
  //   POLICY-B → waf_block=WARN; ssrf_attempt=ERROR
  //
  // input: рядок типу "login_fail=INFO; sql_error=ERROR"
  // ============================================
  'logging-policy': (input, system) => {
    if (!input || !system) return false;

    const normalize = (s) => String(s).replace(/\s+/g, '').toLowerCase();

    let expected = system.expectedConfig || '';

    // Якщо в system є policyId/policy — використовуємо нову, «хакерську» логіку.
    const policyId =
      (system.policyId || system.policy || system.id || '')
        .toString()
        .toUpperCase();

    if (policyId === 'POLICY-A') {
      expected = 'login_fail=INFO; sql_error=ERROR';
    } else if (policyId === 'POLICY-B') {
      expected = 'waf_block=WARN; ssrf_attempt=ERROR';
    }

    if (!expected) return false;

    return normalize(input) === normalize(expected);
  }
};

// Глобальна функція перевірки
export function checkSolution(category, input, systemInfo) {
  const validator = validators[category];

  if (!validator) {
    console.error(`Validator not found for category: ${category}`);
    return false;
  }

  return validator(input, systemInfo);
}
