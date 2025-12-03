// src/utils/validators.js
import { isEven, calculateSerialSum } from './helpers';

/**
 * Валідатори для кожної категорії модулів
 * Кожен валідатор приймає (input, systemInfo) і повертає boolean
 */

export const validators = {
  // 1. URL параметри
  url: (input, system) => {
    // Для URL ми генеруємо system.expected згідно правил мануалу
    return input.trim() === system.expected;
  },

  // 2. HTML коментар (пароль)
  html: (input, system) => {
    // В system.pass уже лежить пароль, обчислений при генерації
    return input.trim() === system.pass;
  },

  // 3. Cookie роль (простий підмодуль COOKIE)
  cookie: (input, system) => {
    // Очікуємо коротку форму: role=admin / access=root / ...
    return input.trim() === system.expected;
  },

  // 4. SQL Injection
  'sql-login': (input, system) => {
    const trimmed = input.trim();

    if (system.backend === 'MySQL' && system.serverId.includes('A')) {
      return trimmed === "admin' OR '1'='1'--";
    }
    if (system.backend === 'PostgreSQL' || isEven(system.serverId)) {
      return trimmed === "admin'--";
    }
    if (system.backend === 'MSSQL' && /^\d/.test(system.serverId)) {
      return trimmed === "admin'; DROP TABLE users--";
    }
    return trimmed === "' OR 1=1--";
  },

  // 5. Command Injection
  cmd: (input, system) => {
    const trimmed = input.trim();

    if (system.os.includes('Linux') && system.shell === 'Bash') {
      if (system.permissions === 'Root') {
        return trimmed.includes('file.txt') && trimmed.includes('cat /etc/shadow');
      }
      return trimmed.includes('file.txt') && trimmed.includes('&& cat /home/*/flag.txt');
    }
    if (system.os.includes('Windows')) {
      return trimmed.includes('file.txt') && trimmed.includes('& type C:\\flag.txt');
    }
    if (system.shell === 'PowerShell') {
      return trimmed.includes('file.txt') && trimmed.includes('Get-Content flag.txt');
    }
    return false;
  },

  // 6. Path Traversal
  path: (input, system) => {
    const sum = calculateSerialSum(system.serial);
    const trimmed = input.trim();

    if (sum % 2 === 0) {
      return trimmed === '../../../etc/passwd';
    }
    return trimmed === '../../../../etc/shadow';
  },

  // 7. XSS
  xss: (input) => {
    const trimmed = input.trim().toLowerCase();
    // Поки що тримаємо просту логіку: допускаємо кілька стандартних payload'ів
    return (
      trimmed === '<script>alert(1)</script>' ||
      trimmed === '"><script>alert(1)</script>' ||
      trimmed === '"><img src=x onerror=alert(1)>'
    );
  },

  // 8. IDOR
  idor: (input, system) => {
    return input.trim() === system.expected;
  },

  // 9. JWT
  jwt: (input) => {
    const trimmed = input.trim().toLowerCase();
    return trimmed.includes('role') && trimmed.includes('admin');
  },

  // 10. File Include
  file: (input, system) => {
    return input.trim() === system.picked.path;
  },

  // 11. CSRF Token
  csrf: (input, system) => {
    const trimmed = input.trim();
    const isHex = /^[0-9A-F]/i.test(system.firstChar);

    if (system.tokenLength >= 32 && isHex) {
      return trimmed === 'csrf_token=00000000000000000000000000000000';
    }
    if (system.tokenLength < 16) {
      return trimmed === 'csrf_token=admin_bypass_2024';
    }
    if (/^\d+$/.test(system.token)) {
      return trimmed === 'csrf_token=12345';
    }
    // Гілка "видалити токен"
    return trimmed === 'csrf_token=' || trimmed === '';
  },

  // 12. SSRF
  ssrf: (input, system) => {
    const trimmed = input.trim().toLowerCase();

    if (system.internalNetwork === 'ENABLED') {
      return trimmed === 'http://localhost/admin';
    }
    if (system.firewallStatus === 'DISABLED') {
      return trimmed === `http://127.0.0.1:${system.port}/flag`.toLowerCase();
    }
    return trimmed === 'http://169.254.169.254/latest/meta-data/';
  },

  // 13. XXE
  xxe: (input, system) => {
    const trimmed = input.trim().toLowerCase();
    const isOldParser = parseFloat(system.parserVersion) < 2.0;

    if (isOldParser && system.validation === 'disabled') {
      return (
        trimmed.includes('<!doctype') &&
        trimmed.includes('<!entity') &&
        trimmed.includes('/etc/passwd')
      );
    }
    return (
      trimmed.includes('<!doctype') &&
      trimmed.includes('<!entity') &&
      (trimmed.includes('php://filter') || trimmed.includes('flag.txt'))
    );
  },

  // 14. LDAP Injection
  ldap: (input, system) => {
    const trimmed = input.trim();

    if (system.directoryType === 'Active Directory') {
      return trimmed.includes('*)(objectClass=*');
    }
    return (
      trimmed.includes('admin)(&(password=*') ||
      trimmed.includes('*)(cn=admin')
    );
  },

  // 15. NoSQL Injection
  nosql: (input, system) => {
    const trimmed = input.trim();

    if (system.acceptsJson) {
      return trimmed.includes('$gt') || trimmed.includes('$ne');
    }
    return trimmed.includes("'||'1'=='1") || trimmed.includes('$regex');
  },

  // 16. SSTI (Server-Side Template Injection)
  ssti: (input, system) => {
    const trimmed = input.trim();

    if (system.engine === 'Jinja2') {
      return trimmed.includes('{{7*7}}') || trimmed.includes('config') || trimmed.includes('os');
    }
    if (system.engine === 'Twig') {
      return trimmed.includes('_self.env');
    }
    if (system.engine === 'Freemarker') {
      return trimmed.includes('?new()') && trimmed.includes('cat flag.txt');
    }
    return false;
  },

  // 17. Mass Assignment
  'mass-assign': (input, system) => {
    const trimmed = input.trim().toLowerCase();
    const field = system.responseFields.field.toLowerCase();
    const target = system.responseFields.target.toLowerCase();

    return trimmed.includes(field) && trimmed.includes(target);
  },

  // 18. Prototype Pollution
  proto: (input) => {
    const trimmed = input.trim().toLowerCase();
    return (trimmed.includes('__proto__') || trimmed.includes('constructor')) &&
           trimmed.includes('isadmin');
  },

  // 19. Rate Limit Bypass
  'rate-limit': (input, system) => {
    const trimmed = input.trim().toLowerCase();

    if (system.hasForwardedFor) {
      return trimmed.includes('x-forwarded-for') || trimmed.includes('x-real-ip');
    }
    return trimmed.includes('user-agent') ||
           trimmed.includes('x-originating-ip');
  },

  // 20. HTTP Header Injection
  'header-inject': (input, system) => {
    const trimmed = input.trim();

    if (system.hasWaf) {
      return trimmed.includes('%0a') && trimmed.includes('Set-Cookie');
    }
    return trimmed.includes('%0d%0a') &&
           (trimmed.includes('Set-Cookie') || trimmed.includes('X-Admin'));
  },

  // 21. BRUTE FORCE PIN: ПОСЛІДОВНІСТЬ (pin-seq)
  'pin-seq': (input, system) => {
    if (!system || !Array.isArray(system.stages) || system.stages.length !== 3) {
      return false;
    }

    // Парсимо три числа позицій, які ввів гравець
    const positions = input
      .trim()
      .split(/\s+/)
      .map(v => parseInt(v, 10))
      .filter(n => !isNaN(n));

    if (positions.length !== 3) return false;
    if (positions.some(p => p < 1 || p > 4)) return false;

    const stages = system.stages;

    const getMaxPos = (pins) => {
      let maxVal = parseInt(pins[0], 10);
      let idx = 0;
      for (let i = 1; i < pins.length; i++) {
        const v = parseInt(pins[i], 10);
        if (v > maxVal) {
          maxVal = v;
          idx = i;
        }
      }
      return idx + 1; // позиція 1–4
    };

    const getMinPos = (pins) => {
      let minVal = parseInt(pins[0], 10);
      let idx = 0;
      for (let i = 1; i < pins.length; i++) {
        const v = parseInt(pins[i], 10);
        if (v < minVal) {
          minVal = v;
          idx = i;
        }
      }
      return idx + 1;
    };

    const findPosByValue = (pins, value) => {
      const str = String(value);
      const idx = pins.findIndex(p => p === str);
      return idx === -1 ? -1 : idx + 1;
    };

    // ЕТАП 1
    const s1 = stages[0];
    let pos1;
    switch (s1.display) {
      case 1:
        pos1 = 2;
        break;
      case 2:
        pos1 = 4;
        break;
      case 3:
        pos1 = getMaxPos(s1.pins);
        break;
      case 4:
        pos1 = getMinPos(s1.pins);
        break;
      default:
        pos1 = 1;
    }
    const val1 = s1.pins[pos1 - 1];

    // ЕТАП 2
    const s2 = stages[1];
    let pos2;
    switch (s2.display) {
      case 1:
        pos2 = pos1;
        break;
      case 2: {
        const p = findPosByValue(s2.pins, val1);
        pos2 = p === -1 ? 1 : p; // fallback, якщо раптом не знайдено
        break;
      }
      case 3:
        pos2 = 1;
        break;
      case 4: {
        const idx = Math.min(Math.max(s1.display, 1), 4);
        pos2 = idx;
        break;
      }
      default:
        pos2 = 1;
    }
    const val2 = s2.pins[pos2 - 1];

    // ЕТАП 3
    const s3 = stages[2];
    let pos3;
    switch (s3.display) {
      case 1: {
        const p = findPosByValue(s3.pins, val2);
        pos3 = p === -1 ? 1 : p;
        break;
      }
      case 2:
        pos3 = pos2;
        break;
      case 3: {
        const idx = Math.min(Math.max(s2.display, 1), 4);
        pos3 = idx;
        break;
      }
      case 4: {
        const p = findPosByValue(s3.pins, val1);
        pos3 = p === -1 ? 1 : p;
        break;
      }
      default:
        pos3 = 1;
    }

    return (
      positions[0] === pos1 &&
      positions[1] === pos2 &&
      positions[2] === pos3
    );
  },

  // 22. COOKIE-ЛАНЦЮГ (cookie-chain)
  'cookie-chain': (input, system) => {
    if (!system || !system.scenario) return false;
    const trimmed = input.trim().toLowerCase();
    const scenario = system.scenario;

    // Для сценаріїв, де змінювалися role і access:
    // очікуємо role=superadmin, access=root і audit=enabled у фінальній cookie #3
    if (scenario === 'role-then-access' || scenario === 'access-then-role') {
      return (
        trimmed.includes('role=superadmin') &&
        trimmed.includes('access=root') &&
        trimmed.includes('audit=enabled')
      );
    }

    // Для сценарію, де ні role, ні access не змінювались раніше:
    // фінальна cookie повинна бути maintenance=true
    if (scenario === 'no-role-access') {
      return (
        trimmed === 'maintenance=true' ||
        trimmed.endsWith('maintenance=true')
      );
    }

    return false;
  }
};

/**
 * Головна функція для перевірки відповіді
 * @param {string} category - категорія модуля (напр. 'sql-login', 'xss')
 * @param {string} input - введення користувача
 * @param {object} systemInfo - системна інформація модуля
 * @returns {boolean} - чи правильна відповідь
 */
export function checkSolution(category, input, systemInfo) {
  const validator = validators[category];

  if (!validator) {
    console.error(`Validator not found for category: ${category}`);
    return false;
  }

  return validator(input, systemInfo);
}
