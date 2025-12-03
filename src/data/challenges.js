// src/data/challenges.js
import { generateSerial, randomFrom } from '../utils/helpers';

/**
 * Всі можливі модулі гри (20 штук)
 * Кожен модуль має:
 * - id: унікальний ідентифікатор
 * - category: тип модуля (використовується для UI та валідатора)
 * - title: назва модуля
 * - description: короткий опис завдання
 * - generateSystem: функція що генерує випадкові параметри
 */

export const FULL_CHALLENGES = [
  // ============================================
  // 1. URL ПАРАМЕТРИ
  // ============================================
  {
    id: 'url-hidden-admin',
    category: 'url',
    title: 'Прихований параметр URL',
    description: 'Переведи систему в адмін-режим, змінивши параметр у URL.',
    generateSystem: () => {
      const base = randomFrom([
        'https://intra.corp/panel',
        'https://app.local/profile',
        'https://secure.example/admin'
      ]);
      const paramCases = [
        { name: 'admin', from: 'false', to: 'true' },
        { name: 'role', from: 'user', to: 'admin' },
        { name: 'mode', from: 'guest', to: 'superuser' },
        { name: 'access', from: 'limited', to: 'full' }
      ];
      const param = randomFrom(paramCases);
      const url = `${base}?${param.name}=${param.from}`;
      const expected = `${base}?${param.name}=${param.to}`;
      
      return { url, expected, param };
    }
  },

  // ============================================
  // 2. HTML КОМЕНТАР (ПАРОЛЬ)
  // ============================================
  {
    id: 'html-comment-password',
    category: 'html',
    title: 'Пароль у вихідному коді',
    description: 'Знайди пароль у HTML-коментарі.',
    generateSystem: () => {
      const pass = randomFrom(['admin123!', 'qwerty!42', 'root42', 'S3cRet!', 'pa$$w0rd']);
      const html = [
        '<form action="/login" method="POST">',
        '  <input type="text" name="user" />',
        '  <input type="password" name="pass" />',
        `  <!-- TODO: прибрати хардкод: ${pass} -->`,
        '</form>'
      ].join('\n');
      
      return { html, pass };
    }
  },

  // ============================================
  // 3. COOKIE РОЛЬ
  // ============================================
  {
    id: 'cookie-role',
    category: 'cookie',
    title: 'Роль у cookie',
    description: 'Підвищи свою роль, змінивши cookie.',
    generateSystem: () => {
      const cookieName = randomFrom(['role', 'mode', 'access']);
      const mapping = {
        role: { from: 'user', to: 'admin' },
        mode: { from: 'basic', to: 'pro' },
        access: { from: 'limited', to: 'root' }
      }[cookieName];

      const header = `Set-Cookie: ${cookieName}=${mapping.from}; Path=/; HttpOnly`;
      const expected = `${cookieName}=${mapping.to}`;

      return { header, cookieName, mapping, expected };
    }
  },

  // ============================================
  // 4. SQL INJECTION (ЛОГІН)
  // ============================================
  {
    id: 'sql-login',
    category: 'sql-login',
    title: 'SQL Injection: логін',
    description: 'Обійди форму входу за допомогою SQL інʼєкції.',
    generateSystem: () => ({
      backend: randomFrom(['MySQL', 'PostgreSQL', 'MSSQL']),
      serverId: generateSerial(),
      database: 'UserAuth_v2.3'
    })
  },

  // ============================================
  // 5. COMMAND INJECTION
  // ============================================
  {
    id: 'cmd-backup',
    category: 'cmd',
    title: 'Command Injection: backup',
    description: 'Спробуй виконати додаткову команду через утиліту бекапу.',
    generateSystem: () => ({
      os: randomFrom(['Linux 5.4', 'Windows 10']),
      shell: randomFrom(['Bash', 'PowerShell']),
      permissions: randomFrom(['Root', 'Standard User'])
    })
  },

  // ============================================
  // 6. PATH TRAVERSAL
  // ============================================
  {
    id: 'path-traversal',
    category: 'path',
    title: 'Path Traversal',
    description: 'Обійди директорію та прочитай системний файл.',
    generateSystem: () => ({
      version: '3.1',
      serial: generateSerial(),
      currentDir: '/var/www/uploads/'
    })
  },

  // ============================================
  // 7. XSS (ALERT)
  // ============================================
  {
    id: 'xss-alert',
    category: 'xss',
    title: 'Простий XSS (alert)',
    description: 'Змусь сторінку виконати alert(1) через параметр пошуку.',
    generateSystem: () => {
      const param = randomFrom(['q', 'search', 'term']);
      return { param };
    }
  },

  // ============================================
  // 8. IDOR (ЧУЖИЙ ПРОФІЛЬ)
  // ============================================
  {
    id: 'idor-profile',
    category: 'idor',
    title: 'Чужий профіль (IDOR)',
    description: 'Отримай доступ до адмін-профілю, змінивши ID у URL.',
    generateSystem: () => {
      const userId = randomFrom([3, 4, 5]);
      const adminId = 1;
      const url = `https://app.local/profile?id=${userId}`;
      const expected = `https://app.local/profile?id=${adminId}`;
      
      return { userId, adminId, url, expected };
    }
  },

  // ============================================
  // 9. JWT (ПІДМІНА РОЛІ)
  // ============================================
  {
    id: 'jwt-role',
    category: 'jwt',
    title: 'JWT: підміна ролі',
    description: 'Зміни роль у JWT-токені на admin.',
    generateSystem: () => {
      const payloadUser = {
        sub: '123',
        role: 'user'
      };
      const payloadAdmin = {
        sub: '123',
        role: 'admin'
      };
      
      return {
        header: '{"alg":"HS256","typ":"JWT"}',
        payloadUser: JSON.stringify(payloadUser),
        payloadAdmin: JSON.stringify(payloadAdmin)
      };
    }
  },

  // ============================================
  // 10. FILE INCLUDE
  // ============================================
  {
    id: 'file-config',
    category: 'file',
    title: 'Читання config.php',
    description: 'Використай параметр file, щоб дістатися до config.php.',
    generateSystem: () => {
      const base = 'https://app.local/download?file=';
      const options = [
        { label: 'config.php', path: '../../config.php' },
        { label: 'backup', path: '../backup/config.php' }
      ];
      const picked = randomFrom(options);
      
      return { base, picked };
    }
  },

  // ============================================
  // 11. CSRF TOKEN BYPASS
  // ============================================
  {
    id: 'csrf-token',
    category: 'csrf',
    title: 'CSRF: обхід токена',
    description: 'Обійди CSRF захист підібравши правильний токен.',
    generateSystem: () => {
      const token = generateSerial() + generateSerial();
      const tokenLength = token.length;
      const firstChar = token[0];
      
      return { token, tokenLength, firstChar };
    }
  },

  // ============================================
  // 12. SSRF (SERVER-SIDE REQUEST FORGERY)
  // ============================================
  {
    id: 'ssrf-internal',
    category: 'ssrf',
    title: 'SSRF: внутрішні ресурси',
    description: 'Виконай запит до внутрішнього сервера.',
    generateSystem: () => {
      const internalNetwork = randomFrom(['ENABLED', 'DISABLED']);
      const firewallStatus = randomFrom(['ENABLED', 'DISABLED']);
      const port = randomFrom([8080, 3000, 5000, 9000]);
      
      return { internalNetwork, firewallStatus, port };
    }
  },

  // ============================================
  // 13. XXE (XML EXTERNAL ENTITY)
  // ============================================
  {
    id: 'xxe-parser',
    category: 'xxe',
    title: 'XXE: XML атака',
    description: 'Використай зовнішню сутність для читання файлів.',
    generateSystem: () => {
      const parserVersion = randomFrom(['1.8', '2.1', '2.5']);
      const validation = randomFrom(['enabled', 'disabled']);
      
      return { parserVersion, validation };
    }
  },

  // ============================================
  // 14. LDAP INJECTION
  // ============================================
  {
    id: 'ldap-search',
    category: 'ldap',
    title: 'LDAP Injection',
    description: 'Обійди пошук у корпоративній директорії.',
    generateSystem: () => {
      const directoryType = randomFrom(['Active Directory', 'OpenLDAP']);
      
      return { directoryType };
    }
  },

  // ============================================
  // 15. NoSQL INJECTION (MongoDB)
  // ============================================
  {
    id: 'nosql-mongo',
    category: 'nosql',
    title: 'NoSQL Injection: MongoDB',
    description: 'Обійди логін через MongoDB інʼєкцію.',
    generateSystem: () => {
      const acceptsJson = randomFrom([true, false]);
      
      return { acceptsJson, database: 'MongoDB' };
    }
  },

  // ============================================
  // 16. SSTI (SERVER-SIDE TEMPLATE INJECTION)
  // ============================================
  {
    id: 'ssti-template',
    category: 'ssti',
    title: 'SSTI: Template Injection',
    description: 'Виконай код через template engine.',
    generateSystem: () => {
      const engine = randomFrom(['Jinja2', 'Twig', 'Freemarker']);
      
      return { engine };
    }
  },

  // ============================================
  // 17. MASS ASSIGNMENT
  // ============================================
  {
    id: 'mass-assignment',
    category: 'mass-assign',
    title: 'Mass Assignment',
    description: 'Додай приховані поля для підвищення привілеїв.',
    generateSystem: () => {
      const responseFields = randomFrom([
        { field: 'role', value: 'user', target: 'admin' },
        { field: 'isAdmin', value: 'false', target: 'true' },
        { field: 'permissions', value: '[]', target: '["admin"]' }
      ]);
      
      return { responseFields };
    }
  },

  // ============================================
  // 18. PROTOTYPE POLLUTION
  // ============================================
  {
    id: 'proto-pollution',
    category: 'proto',
    title: 'Prototype Pollution',
    description: 'Змодифікуй JavaScript prototype для отримання прав.',
    generateSystem: () => {
      const framework = randomFrom(['Vue', 'Express', 'Lodash']);
      
      return { framework };
    }
  },

  // ============================================
  // 19. RATE LIMIT BYPASS
  // ============================================
  {
    id: 'rate-limit',
    category: 'rate-limit',
    title: 'Rate Limit Bypass',
    description: 'Обійди обмеження кількості запитів.',
    generateSystem: () => {
      const hasForwardedFor = randomFrom([true, false]);
      const userAgent = randomFrom(['Mozilla/5.0', 'Chrome/90.0']);
      
      return { hasForwardedFor, userAgent };
    }
  },

  // ============================================
  // 20. HTTP HEADER INJECTION
  // ============================================
  {
    id: 'header-injection',
    category: 'header-inject',
    title: 'HTTP Header Injection',
    description: 'Інʼєкція власних HTTP заголовків.',
    generateSystem: () => {
      const serverType = randomFrom(['Apache', 'Nginx', 'IIS']);
      const hasWaf = randomFrom([true, false]);
      
      return { serverType, hasWaf };
    }
  },
    // ============================================
  // 21. BRUTE FORCE PIN: ПОСЛІДОВНІСТЬ
  // ============================================
  {
    id: 'pin-seq',
    category: 'pin-seq',
    title: 'Brute Force PIN: послідовність',
    description: 'Визнач правильну послідовність натискань PIN-кодів на трьох етапах.',
    generateSystem: () => {
      const generatePin = () => {
        const n = Math.floor(Math.random() * 10000); // 0000–9999
        return n.toString().padStart(4, '0');
      };

      const genStage = () => ({
        display: randomFrom([1, 2, 3, 4]),
        pins: [generatePin(), generatePin(), generatePin(), generatePin()]
      });

      return {
        // Три етапи, кожен з дисплеєм і чотирма PIN'ами
        stages: [genStage(), genStage(), genStage()]
        // Очікувану послідовність позицій обчислюватиме валідатор за правилами мануалу
      };
    }
  },
  // ============================================
  // 22. COOKIE-ЛАНЦЮГ
  // ============================================
  {
    id: 'cookie-chain',
    category: 'cookie-chain',
    title: 'Cookie-ланцюг',
    description: 'Зміни три послідовні cookie так, щоб досягти потрібного стану доступу.',
    generateSystem: () => {
      const scenarios = [
        {
          // Спочатку змінюється role, потім access
          cookies: [
            'Set-Cookie: role=user; Path=/; HttpOnly; Secure',   // COOKIE #1
            'Set-Cookie: access=basic; Path=/; HttpOnly',        // COOKIE #2
            'Set-Cookie: session=xyz; Path=/; HttpOnly'          // COOKIE #3
          ],
          scenario: 'role-then-access'
        },
        {
          // Спочатку змінюється access, потім role
          cookies: [
            'Set-Cookie: access=limited; Path=/; HttpOnly; Secure',
            'Set-Cookie: role=user; Path=/; Secure',
            'Set-Cookie: session=abc; Path=/; HttpOnly'
          ],
          scenario: 'access-then-role'
        },
        {
          // Жоден role/access на початку не змінюється → гілка priority/maintenance
          cookies: [
            'Set-Cookie: session=abc123; Path=/; Secure',
            'Set-Cookie: pref=dark; Path=/; SameSite=Lax',
            'Set-Cookie: session=zzz; Path=/; HttpOnly'
          ],
          scenario: 'no-role-access'
        }
      ];

      return randomFrom(scenarios);
    }
  },



];

/**
 * Вибирає 5 випадкових модулів з усіх доступних
 * @returns {Array} - масив з 5 випадкових модулів
 */
export function getRandomChallenges(count = 5) {
  const shuffled = [...FULL_CHALLENGES].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * Знаходить модуль за ID
 * @param {string} id - ID модуля
 * @returns {object|null} - модуль або null
 */
export function getChallengeById(id) {
  return FULL_CHALLENGES.find(challenge => challenge.id === id) || null;
}

/**
 * Повертає всі модулі певної категорії
 * @param {string} category - категорія (напр. 'sql-login', 'xss')
 * @returns {Array} - масив модулів
 */
export function getChallengesByCategory(category) {
  return FULL_CHALLENGES.filter(challenge => challenge.category === category);
}
