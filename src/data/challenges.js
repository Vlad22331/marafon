// src/data/challenges.js
import { generateSerial, randomFrom } from '../utils/helpers';

export const FULL_CHALLENGES = [
  // ============================================
  // 1. URL ПАРАМЕТРИ (ПОВНІСТЮ ПЕРЕПИСАНИЙ)
  // ============================================
  {
    id: 'url-params-advanced',
    category: 'url',
    title: 'URL-параметри',
    description: 'Змінити URL згідно з правилами протоколу та параметрів.',
    generateSystem: () => {
      const protocols = ['http', 'https'];
      const protocol = randomFrom(protocols);
      const domains = ['intra.corp', 'app.local', 'secure.example', 'api.service'];
      const domain = randomFrom(domains);
      const paths = ['/panel', '/profile', '/admin', '/user/view', '/api/data'];
      const path = randomFrom(paths);
      
      // Генеруємо кількість параметрів (0-4)
      const paramCount = randomFrom([0, 1, 2, 3, 4]);
      
      let url = `${protocol}://${domain}${path}`;
      let params = [];
      
      if (paramCount === 0) {
        // Без параметрів
        const hasAdmin = path.includes('admin');
        params = [];
      } else if (paramCount === 1) {
        const possibleParams = [
          { key: 'access', value: randomFrom(['limited', 'basic']) },
          { key: 'mode', value: 'guest' },
          { key: 'id', value: randomFrom(['5', '7', '3']) }
        ];
        params.push(randomFrom(possibleParams));
      } else if (paramCount === 2) {
        params = [
          { key: 'access', value: 'limited' },
          { key: 'page', value: '1' }
        ];
      } else if (paramCount === 3) {
        params = [
          { key: randomFrom(['admin', 'isAdmin']), value: 'false' },
          { key: 'debug', value: '0' },
          { key: 'test', value: '1' }
        ];
      } else {
        params = [
          { key: 'role', value: 'user' },
          { key: 'page', value: '2' },
          { key: 'debug', value: '0' },
          { key: 'id', value: '5' }
        ];
      }
      
      if (params.length > 0) {
        const queryString = params.map(p => `${p.key}=${p.value}`).join('&');
        url += `?${queryString}`;
      }
      
      return {
        url,
        protocol: protocol.toUpperCase(),
        paramCount,
        params,
        hasAdmin: path.includes('admin'),
        hasApi: url.includes('api'),
        path
      };
    }
  },

  // ============================================
  // 2. HTML КОМЕНТАР (ПОВНІСТЮ ПЕРЕПИСАНИЙ)
  // ============================================
  {
    id: 'html-comment-advanced',
    category: 'html',
    title: 'HTML-коментар (пароль)',
    description: 'Знайди пароль у HTML-коментарі згідно з правилами.',
    generateSystem: () => {
      const lineCount = randomFrom([2, 3, 5, 6, 8]);
      const hasId = randomFrom([true, false]);
      
      let html = '';
      let password = '';
      let commentType = '';
      
      if (lineCount > 7 && hasId) {
        commentType = 'TODO/FIXME';
        const hasMultipleColons = randomFrom([true, false]);
        
        if (hasMultipleColons) {
          password = randomFrom(['secret', 'admin', 'key123']);
          html = [
            '<form id="loginForm" action="/login">',
            '  <input type="text" name="user" />',
            '  <input type="password" name="pass" />',
            `  <!-- TODO: remove: ${password}: legacy code -->`,
            '  <button>Submit</button>',
            '  <div class="footer">Footer</div>',
            '  <script src="app.js"></script>',
            '</form>'
          ].join('\n');
        } else {
          const words = ['remove', 'old', randomFrom(['pass123', 'admin42', 'secret99']), 'test'];
          password = words[2];
          html = [
            '<form id="mainForm" method="POST">',
            '  <label>Username:</label>',
            '  <input type="text" name="username" />',
            `  <!-- FIXME: ${words.join(' ')} -->`,
            '  <label>Password:</label>',
            '  <input type="password" />',
            '  <button type="submit">Login</button>',
            '  <a href="/help">Help</a>',
            '</form>'
          ].join('\n');
        }
      } else if (lineCount >= 4 && lineCount <= 7 || !hasId) {
        commentType = 'DEBUG';
        password = randomFrom(['testpass', 'admin2024', 'devkey']);
        const atStart = randomFrom([true, false]);
        
        if (atStart) {
          html = [
            '<div class="container">',
            `  <!-- DEBUG: ${password} -->`,
            '  <form action="/auth">',
            '    <input type="text" />',
            '  </form>',
            '</div>'
          ].join('\n');
        } else {
          html = [
            '<form method="POST">',
            '  <input name="user" />',
            `  <!-- Internal DEBUG ${password} note -->`,
            '  <button>Submit</button>',
            '</form>'
          ].join('\n');
          // Для випадку "DEBUG всередині" - password це перше слово після DEBUG
        }
      } else {
        commentType = 'PASSWORD/PASS/SECRET';
        const rawPass = randomFrom(['pass123word', 'key456test', 'secret789']);
        password = rawPass.replace(/\d/g, ''); // Видаляємо цифри
        html = [
          '<form>',
          `  <!-- PASSWORD: ${rawPass} -->`,
          '</form>'
        ].join('\n');
      }
      
      return {
        html,
        password,
        lineCount,
        hasId,
        commentType
      };
    }
  },

  // ============================================
  // 3. COOKIE (ПОВНІСТЮ ПЕРЕПИСАНИЙ)
  // ============================================
  {
    id: 'cookie-advanced',
    category: 'cookie',
    title: 'Cookie',
    description: 'Змінити cookie згідно з прапорцями та полями.',
    generateSystem: () => {
      const hasHttpOnly = randomFrom([true, false]);
      const hasSecure = randomFrom([true, false]);
      const hasSameSite = randomFrom([true, false]);
      
      let cookieParts = [];
      let cookieName = randomFrom(['sessionid', 'auth', 'token']);
      let fields = {};
      
      // Генеруємо основні поля
      if (randomFrom([true, false])) {
        fields.role = randomFrom(['user', 'guest', 'member']);
      }
      if (randomFrom([true, false])) {
        fields.access = randomFrom(['basic', 'limited', 'normal']);
      }
      
      // Формуємо cookie
      cookieParts.push(`${cookieName}=${randomFrom(['abc123', 'xyz789'])}`);
      
      if (fields.role) {
        cookieParts.push(`role=${fields.role}`);
      }
      if (fields.access) {
        cookieParts.push(`access=${fields.access}`);
      }
      
      cookieParts.push('Path=/');
      
      if (hasHttpOnly) cookieParts.push('HttpOnly');
      if (hasSecure) cookieParts.push('Secure');
      if (hasSameSite) cookieParts.push('SameSite=Lax');
      
      const header = `Set-Cookie: ${cookieParts.join('; ')}`;
      const semicolonCount = (header.match(/;/g) || []).length;
      
      // Визначаємо чи є test/beta в імені
      const hasTestOrBeta = cookieName.includes('test') || cookieName.includes('beta');
      
      return {
        header,
        cookieName,
        fields,
        hasHttpOnly,
        hasSecure,
        hasSameSite,
        sameSiteValue: hasSameSite ? 'Lax' : null,
        semicolonCount,
        hasTestOrBeta
      };
    }
  },

  // ============================================
  // 4-10. ПРОСТІ МОДУЛІ (БЕЗ ЗМІН або МІНІМАЛЬНІ)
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

  {
    id: 'cmd-backup',
    category: 'cmd',
    title: 'Command Injection: backup',
    description: 'Виконай додаткову команду через утиліту бекапу.',
    generateSystem: () => ({
      os: randomFrom(['Linux 5.4', 'Windows 10']),
      shell: randomFrom(['Bash', 'PowerShell', 'cmd']),
      permissions: randomFrom(['Root', 'Admin', 'Standard'])
    })
  },

  {
    id: 'path-traversal',
    category: 'path',
    title: 'Path Traversal',
    description: 'Прочитай системний файл через обхід директорії.',
    generateSystem: () => ({
      serial: generateSerial(),
      currentDir: '/var/www/uploads/'
    })
  },

  {
    id: 'xss-alert',
    category: 'xss',
    title: 'XSS: alert(1)',
    description: 'Виконай alert(1) через параметр пошуку.',
    generateSystem: () => ({
      inputType: randomFrom(['text', 'search', 'url']),
      hasScriptFilter: randomFrom([true, false])
    })
  },

  {
    id: 'idor-profile',
    category: 'idor',
    title: 'IDOR: чужий профіль',
    description: 'Отримай доступ до чужого профілю через зміну ID.',
    generateSystem: () => {
      const userId = randomFrom([3, 4, 5, 6, 7, 8]);
      const hasApi = randomFrom([true, false]);
      const httpMethod = randomFrom(['GET', 'POST']);
      
      let url;
      if (hasApi) {
        url = httpMethod === 'GET' 
          ? `https://api.local/user?id=${userId}`
          : `https://api.local/profile?user_id=${userId}`;
      } else {
        url = `https://app.local/profile?id=${userId}`;
      }
      
      return {
        url,
        userId,
        hasApi,
        httpMethod
      };
    }
  },

  {
    id: 'jwt-role',
    category: 'jwt',
    title: 'JWT: підміна ролі',
    description: 'Зміни роль у JWT-токені.',
    generateSystem: () => {
      const algorithm = randomFrom(['HS256', 'RS256', 'HS512']);
      const hasExp = randomFrom([true, false]);
      const hasKid = algorithm === 'RS256' && randomFrom([true, false]);
      
      const header = {
        alg: algorithm,
        typ: 'JWT'
      };
      if (hasKid) header.kid = 'key123';
      
      const payload = {
        sub: '123',
        role: 'user'
      };
      if (hasExp) payload.exp = 1735689600;
      if (randomFrom([true, false])) payload.isAdmin = false;
      if (randomFrom([true, false])) payload.admin = false;
      
      return {
        header: JSON.stringify(header, null, 2),
        payload: JSON.stringify(payload, null, 2),
        algorithm,
        hasExp,
        hasKid
      };
    }
  },

  {
    id: 'file-config',
    category: 'file',
    title: 'File Include: config.php',
    description: 'Дістанься до config.php через параметр file.',
    generateSystem: () => {
      const hasBackupMention = randomFrom([true, false]);
      const currentPath = randomFrom(['docs/reports/', 'uploads/', 'public/files/']);
      
      return {
        currentPath,
        hasBackupMention,
        baseUrl: 'https://app.local/download?file='
      };
    }
  },

  // ============================================
  // 11-20. ІНШІ МОДУЛІ (МІНІМАЛЬНІ ЗМІНИ)
  // ============================================
  {
    id: 'csrf-token',
    category: 'csrf',
    title: 'CSRF: підміна токена',
    description: 'Обійди CSRF захист.',
    generateSystem: () => {
      const token = generateSerial() + generateSerial();
      return {
        token,
        tokenLength: token.length,
        firstChar: token[0],
        isOnlyDigits: /^\d+$/.test(token)
      };
    }
  },

  {
    id: 'ssrf-internal',
    category: 'ssrf',
    title: 'SSRF: внутрішні ресурси',
    description: 'Виконай запит до внутрішнього сервера.',
    generateSystem: () => ({
      internalNetwork: randomFrom(['ENABLED', 'DISABLED']),
      firewallStatus: randomFrom(['ENABLED', 'DISABLED']),
      port: randomFrom([80, 8080, 3000, 5000])
    })
  },

  {
    id: 'xxe-parser',
    category: 'xxe',
    title: 'XXE: XML атака',
    description: 'Використай зовнішню сутність для читання файлів.',
    generateSystem: () => ({
      parserVersion: randomFrom(['1.5', '1.8', '2.1', '2.3']),
      validation: randomFrom(['enabled', 'disabled'])
    })
  },

  {
    id: 'ldap-search',
    category: 'ldap',
    title: 'LDAP Injection',
    description: 'Обійди LDAP-запит.',
    generateSystem: () => ({
      directoryType: randomFrom(['Active Directory', 'OpenLDAP', 'Other'])
    })
  },

  {
    id: 'nosql-mongo',
    category: 'nosql',
    title: 'NoSQL Injection: MongoDB',
    description: 'Обійди логін через MongoDB.',
    generateSystem: () => ({
      acceptsJson: randomFrom([true, false])
    })
  },

  {
    id: 'ssti-template',
    category: 'ssti',
    title: 'SSTI: Template Injection',
    description: 'Виконай код через шаблонізатор.',
    generateSystem: () => ({
      engine: randomFrom(['Jinja2', 'Twig', 'Freemarker', 'Unknown'])
    })
  },

  {
    id: 'mass-assignment',
    category: 'mass-assign',
    title: 'Mass Assignment',
    description: 'Додай приховані поля.',
    generateSystem: () => {
      const fields = [];
      if (randomFrom([true, false])) fields.push({ key: 'role', value: 'user' });
      if (randomFrom([true, false])) fields.push({ key: 'isAdmin', value: 'false' });
      if (randomFrom([true, false])) fields.push({ key: 'permissions', value: '[]' });
      
      return {
        responseJson: JSON.stringify(
          fields.reduce((obj, f) => ({ ...obj, [f.key]: f.value }), {}),
          null,
          2
        ),
        fields
      };
    }
  },

  {
    id: 'proto-pollution',
    category: 'proto',
    title: 'Prototype Pollution',
    description: 'Змодифікуй JavaScript prototype.',
    generateSystem: () => ({
      framework: randomFrom(['Vue', 'Express', 'Lodash'])
    })
  },

  {
    id: 'rate-limit',
    category: 'rate-limit',
    title: 'Rate Limit Bypass',
    description: 'Обійди обмеження запитів.',
    generateSystem: () => ({
      supportsXForwardedFor: randomFrom([true, false])
    })
  },

  {
    id: 'header-inject',
    category: 'header-inject',
    title: 'HTTP Header Injection',
    description: 'Інʼєкція HTTP заголовків.',
    generateSystem: () => ({
      serverType: randomFrom(['Apache', 'Nginx', 'IIS']),
      wafEnabled: randomFrom([true, false])
    })
  },

  // ============================================
  // 21. BRUTE FORCE PIN (НОВИЙ МОДУЛЬ)
  // ============================================
  {
    id: 'brute-force-pin',
    category: 'brute-pin',
    title: 'Brute Force PIN: послідовність',
    description: 'Пройди три етапи, вибираючи правильні PIN-коди.',
    generateSystem: () => {
      // Генеруємо 3 етапи
      const stages = [];
      
      for (let i = 0; i < 3; i++) {
        const display = randomFrom([1, 2, 3, 4]);
        const pins = [
          Math.floor(1000 + Math.random() * 9000),
          Math.floor(1000 + Math.random() * 9000),
          Math.floor(1000 + Math.random() * 9000),
          Math.floor(1000 + Math.random() * 9000)
        ];
        
        stages.push({ display, pins });
      }
      
      return {
        stages,
        currentStage: 0,
        stage1Choice: null, // { position, value, display }
        stage2Choice: null
      };
    }
  },

  // ============================================
  // 22. COOKIE-ЛАНЦЮГ (НОВИЙ МОДУЛЬ)
  // ============================================
  {
    id: 'cookie-chain',
    category: 'cookie-chain',
    title: 'Cookie-ланцюг',
    description: 'Пройди три хвилі трансформації cookie.',
    generateSystem: () => {
      const waves = [];
      
      // Wave 1
      const wave1HasRole = randomFrom([true, false]);
      const wave1HasAccess = !wave1HasRole && randomFrom([true, false]);
      
      let wave1Parts = ['session=abc123'];
      if (wave1HasRole) wave1Parts.push('role=user');
      if (wave1HasAccess) wave1Parts.push(`access=${randomFrom(['basic', 'limited'])}`);
      wave1Parts.push('Path=/');
      
      waves.push({
        waveNumber: 1,
        header: `Set-Cookie: ${wave1Parts.join('; ')}`
      });
      
      // Wave 2
      let wave2Parts = ['session=def456'];
      if (randomFrom([true, false])) wave2Parts.push('access=normal');
      if (randomFrom([true, false])) wave2Parts.push('role=member');
      wave2Parts.push('Path=/');
      
      waves.push({
        waveNumber: 2,
        header: `Set-Cookie: ${wave2Parts.join('; ')}`
      });
      
      // Wave 3
      let wave3Parts = ['session=ghi789'];
      if (randomFrom([true, false])) wave3Parts.push('role=guest');
      if (randomFrom([true, false])) wave3Parts.push('access=limited');
      wave3Parts.push('Path=/');
      
      waves.push({
        waveNumber: 3,
        header: `Set-Cookie: ${wave3Parts.join('; ')}`
      });
      
      return {
        waves,
        currentWave: 0,
        changedFields: [] // Буде заповнюватись: ['role'], ['access'], ['priority']
      };
    }
  }
];

export function getRandomChallenges(count = 5) {
  const shuffled = [...FULL_CHALLENGES].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function getChallengeById(id) {
  return FULL_CHALLENGES.find(c => c.id === id) || null;
}