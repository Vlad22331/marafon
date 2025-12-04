// src/data/manualSections.js

export const MANUAL_SECTIONS = [
  // ============================================
  // 0. ЗАГАЛЬНІ ПРАВИЛА (ОНОВЛЕНО)
  // ============================================
  {
    category: 'general',
    title: '0. ЗАГАЛЬНІ ПРАВИЛА',
    color: 'white',
    borderColor: 'gray-700',
    rules: [
      'Гра проходить РІВНЯМИ. На рівні 1 — 3 модулі, на рівні 2 — 5, на рівні 3 — 7. Чим вищий рівень, тим складніші модулі.',
      'У команди є 3 ЖИТТЯ. Кожна помилка в будь-якому модулі забирає 1 життя. Нуль життів = програш, навіть якщо модуль майже пройдено.',
      'На всю гру є ОБМЕЖЕНИЙ ЧАС. Стеж за таймером у терміналі хакера й не затягуй обговорення.',
      'Кожен модуль працює за ВЛАСНИМ набором правил.',
      'У межах одного модуля читай правила ЗВЕРХУ ВНИЗ і виконуй ПЕРШЕ правило, яке підходить до поточної ситуації.',
      'Якщо модуль має кілька етапів — інформація з попередніх етапів може бути важливою. Записуй позиції, значення, профілі, прапорці та інші ключові параметри.',
      'АНАЛІТИК ЧИТАЄ цей мануал, ставить уточнювальні запитання і диктує дії. ХАКЕР НЕ БАЧИТЬ мануал і ВИКОНУЄ лише інструкції аналітика.'
    ]
  },

  // ============================================
  // 1. JWT: ЕСКАЛАЦІЯ РОЛІ
  // ============================================
  {
    category: 'jwt-escalation',
    title: '1. МОДУЛЬ «JWT: ЕСКАЛАЦІЯ РОЛІ»',
    color: 'green-400',
    borderColor: 'blue-800',
    rules: [
      'Показано декодовані частини JWT: Header (alg, kid, typ) і Payload (sub, role, exp, інші поля).',
      'Також показано SERVER PROFILE (STRICT / BALANCED / LEGACY).',
      'Мета модуля — сконструювати токен, який дасть роль admin, використовуючи слабкі налаштування валідації підпису.',
      {
        condition: 'Якщо PROFILE = STRICT:',
        nested: [
          { text: 'У Header змінити alg на "none" незалежно від початкового значення.' },
          { text: 'У Payload встановити role="admin".' },
          { text: 'Якщо є isAdmin або admin зі значенням false → змінити на true.' }
        ]
      },
      {
        condition: 'Якщо PROFILE = LEGACY:',
        nested: [
          { text: 'Так само змінити alg на "none".' },
          { text: 'У Payload встановити role="admin".' },
          { text: 'Якщо є isAdmin=false або admin=false → змінити на true.' }
        ]
      },
      {
        condition: 'Якщо PROFILE = BALANCED:',
        nested: [
          { text: 'alg може залишатися HS256 (підпис поки не змінюється).' },
          { text: 'У Payload встановити role="admin".' },
          { text: 'Якщо є поле exp — збільшити його значення (наприклад, +1000).' },
          { text: 'Якщо є isAdmin=false або admin=false → змінити на true.' }
        ]
      },
      'Модуль знешкоджено, коли введено НОВИЙ JWT (або його декодовані частини) з роллю admin і потрібними змінами alg/exp згідно з PROFILE.'
    ]
  },

  // ============================================
  // 2. ЛАНЦЮГ СЕСІЙ (МОДУЛЬ НА ПАМʼЯТЬ)
  // ============================================
  {
    category: 'session-chain',
    title: '2. МОДУЛЬ «ЛАНЦЮГ СЕСІЙ»',
    color: 'indigo-400',
    borderColor: 'indigo-700',
    rules: [
      'Модуль складається з ПʼЯТИ ЕТАПІВ.',
      'На кожному етапі показано число на дисплеї (від 1 до 4) і ЧОТИРИ токени (TKN-XX) у слотах 1–4.',
      'На кожному етапі потрібно натиснути ОДИН слот.',
      'Будь-яка помилка повертає модуль до Етапу 1.',
      'На кожному етапі ЗАПАМʼЯТАЙ: позицію натиснутого слота, значення токена в цьому слоті й число на дисплеї.',
      {
        condition: 'ЕТАП 1:',
        nested: [
          { condition: 'Якщо дисплей = 1 або 2:', text: 'натиснути слот 2.' },
          { condition: 'Якщо дисплей = 3:', text: 'натиснути слот 4.' },
          { condition: 'Якщо дисплей = 4:', text: 'натиснути слот із НАЙМЕНШИМ значенням токена (якщо кілька — найлівіший).' }
        ]
      },
      'Після Етапу 1: ЗАПИСАТИ позицію, значення токена й число на дисплеї.',
      {
        condition: 'ЕТАП 2:',
        nested: [
          { condition: 'Якщо дисплей = 1:', text: 'натиснути слот на ТІЙ САМІЙ ПОЗИЦІЇ, що й на Етапі 1.' },
          { condition: 'Якщо дисплей = 2:', text: 'натиснути слот із ТИМ САМИМ ЗНАЧЕННЯМ, що й токен, обраний на Етапі 1 (якщо кілька — найлівіший).' },
          { condition: 'Якщо дисплей = 3:', text: 'натиснути слот 1.' },
          { condition: 'Якщо дисплей = 4:', text: 'натиснути слот із номером, який дорівнює ЧИСЛУ НА ДИСПЛЕЇ ЕТАПУ 1.' }
        ]
      },
      'Після Етапу 2 знову ЗАПИСАТИ позицію, значення токена й число на дисплеї.',
      {
        condition: 'ЕТАП 3:',
        nested: [
          { condition: 'Якщо дисплей = 1:', text: 'натиснути слот на ТІЙ САМІЙ ПОЗИЦІЇ, що й на Етапі 2.' },
          { condition: 'Якщо дисплей = 2:', text: 'натиснути слот із ТИМ САМИМ ЗНАЧЕННЯМ, що й токен, обраний на Етапі 1.' },
          { condition: 'Якщо дисплей = 3:', text: 'натиснути слот із ТИМ САМИМ ЗНАЧЕННЯМ, що й токен, обраний на Етапі 2.' },
          { condition: 'Якщо дисплей = 4:', text: 'натиснути слот із НАЙБІЛЬШИМ значенням токена.' }
        ]
      },
      'Після Етапу 3 ЗАПИСАТИ позицію, значення токена й число на дисплеї.',
      {
        condition: 'ЕТАП 4:',
        nested: [
          { condition: 'Якщо дисплей = 1:', text: 'натиснути слот із ТИМ САМИМ ЗНАЧЕННЯМ, що й токен, обраний на Етапі 3.' },
          { condition: 'Якщо дисплей = 2:', text: 'натиснути слот на ТІЙ САМІЙ ПОЗИЦІЇ, що й на Етапі 1.' },
          { condition: 'Якщо дисплей = 3:', text: 'натиснути слот на ТІЙ САМІЙ ПОЗИЦІЇ, що й на Етапі 2.' },
          { condition: 'Якщо дисплей = 4:', text: 'натиснути слот на ТІЙ САМІЙ ПОЗИЦІЇ, що й на Етапі 3.' }
        ]
      },
      'Після Етапу 4 знову ЗАПИСАТИ позицію та значення токена.',
      {
        condition: 'ЕТАП 5 (ФІНАЛЬНИЙ):',
        nested: [
          { condition: 'Якщо дисплей = 1:', text: 'натиснути слот із ТИМ САМИМ ЗНАЧЕННЯМ, що й токен, обраний на Етапі 2.' },
          { condition: 'Якщо дисплей = 2:', text: 'натиснути слот із ТИМ САМИМ ЗНАЧЕННЯМ, що й токен, обраний на Етапі 4.' },
          { condition: 'Якщо дисплей = 3:', text: 'натиснути слот на ТІЙ САМІЙ ПОЗИЦІЇ, що й на Етапі 3.' },
          { condition: 'Якщо дисплей = 4:', text: 'натиснути слот із ТИМ САМИМ ЗНАЧЕННЯМ, що й токен, обраний на Етапі 1.' }
        ]
      },
      'Модуль знешкоджено, коли всі 5 етапів виконані без помилки.'
    ]
  },

  // ============================================
  // 3. SQL INJECTION: МАТРИЦЯ ЛОГІНУ
  // ============================================
  {
    category: 'sql-matrix',
    title: '3. МОДУЛЬ «SQL INJECTION: МАТРИЦЯ ЛОГІНУ»',
    color: 'red-400',
    borderColor: 'red-700',
    rules: [
      'Показано: BACKEND (MySQL, PostgreSQL, MSSQL), режим WAF (STRICT/BALANCED/LEGACY) і базу даних.',
      'Мета — підібрати payload, який дасть вхід без валідних облікових даних.',
      {
        condition: 'Якщо BACKEND = MySQL і WAF = STRICT:',
        payload: "admin' OR '1'='1'--",
        extra: 'Класична інʼєкція з коментарем --.'
      },
      {
        condition: 'Якщо BACKEND = MySQL і WAF = LEGACY:',
        payload: "admin' OR '1'='1'#",
        extra: 'Використати # як коментар (старі конфігурації MySQL).'
      },
      {
        condition: 'Якщо BACKEND = PostgreSQL:',
        payload: "admin' OR '1'='1'--",
        extra: 'PostgreSQL приймає коментар -- без додаткових обмежень.'
      },
      {
        condition: 'Якщо BACKEND = MSSQL і WAF = STRICT:',
        payload: "admin'; WAITFOR DELAY '0:0:3'--",
        extra: 'Time-based payload: затримка підтвердить виконання інʼєкції.'
      },
      {
        condition: 'Якщо BACKEND = MSSQL і WAF = LEGACY:',
        payload: "' OR 1=1--",
        extra: 'Простий OR-базований payload.'
      },
      {
        condition: 'В усіх інших випадках (BALANCED або невідомі параметри):',
        payload: "' OR 1=1--",
        extra: 'Універсальний запасний payload.'
      },
      'Модуль знешкоджено, коли в полі пароля введено payload згідно відповідного правила.'
    ]
  },

  // ============================================
  // 4. АДАПТИВНА АТАКА WAF
  // ============================================
  {
    category: 'waf-adaptive',
    title: '4. МОДУЛЬ «АДАПТИВНА АТАКА WAF»',
    color: 'yellow-300',
    borderColor: 'yellow-700',
    rules: [
      'Модуль показує ПОСЛІДОВНІСТЬ РЕАКЦІЙ WAF/бекенду: 403 BLOCK, 500 ERROR, REDIRECT CAPTCHA, NORMAL 200.',
      'Під ними є чотири дії атакувальника: OBFUSCATE, SWITCH VECTOR, LOW & SLOW, CHAIN.',
      'На кожен сигнал WAF треба натиснути ОДНУ дію атаки. Послідовність росте (як у "Саймон каже").',
      'Кількість STRIKES показує, скільки разів ви вже помилилися. При збільшенні STRIKES потрібно переходити до іншого набору правил.',

      {
        condition: 'Якщо WAF PROFILE = STRICT:',
        nested: [
          {
            condition: 'STRIKES = 0:',
            nested: [
              { text: '403 BLOCK → натиснути OBFUSCATE' },
              { text: '500 ERROR → натиснути CHAIN' },
              { text: 'REDIRECT CAPTCHA → натиснути LOW & SLOW' },
              { text: 'NORMAL 200 → натиснути LOW & SLOW' }
            ]
          },
          {
            condition: 'STRIKES = 1:',
            nested: [
              { text: '403 BLOCK → натиснути SWITCH VECTOR' },
              { text: '500 ERROR → натиснути OBFUSCATE' },
              { text: 'REDIRECT CAPTCHA → натиснути OBFUSCATE' },
              { text: 'NORMAL 200 → натиснути LOW & SLOW' }
            ]
          },
          {
            condition: 'STRIKES ≥ 2:',
            nested: [
              { text: '403 BLOCK → натиснути CHAIN' },
              { text: '500 ERROR → натиснути SWITCH VECTOR' },
              { text: 'REDIRECT CAPTCHA → натиснути SWITCH VECTOR' },
              { text: 'NORMAL 200 → натиснути CHAIN' }
            ]
          }
        ]
      },

      {
        condition: 'Якщо WAF PROFILE = BALANCED:',
        nested: [
          {
            condition: 'STRIKES = 0:',
            nested: [
              { text: '403 BLOCK → натиснути SWITCH VECTOR' },
              { text: '500 ERROR → натиснути OBFUSCATE' },
              { text: 'REDIRECT CAPTCHA → натиснути OBFUSCATE' },
              { text: 'NORMAL 200 → натиснути LOW & SLOW' }
            ]
          },
          {
            condition: 'STRIKES = 1:',
            nested: [
              { text: '403 BLOCK → натиснути OBFUSCATE' },
              { text: '500 ERROR → натиснути CHAIN' },
              { text: 'REDIRECT CAPTCHA → натиснути LOW & SLOW' },
              { text: 'NORMAL 200 → натиснути LOW & SLOW' }
            ]
          },
          {
            condition: 'STRIKES ≥ 2:',
            nested: [
              { text: '403 BLOCK → натиснути CHAIN' },
              { text: '500 ERROR → натиснути CHAIN' },
              { text: 'REDIRECT CAPTCHA → натиснути SWITCH VECTOR' },
              { text: 'NORMAL 200 → натиснути CHAIN' }
            ]
          }
        ]
      },

      {
        condition: 'Якщо WAF PROFILE = LEGACY:',
        nested: [
          {
            condition: 'STRIKES = 0:',
            nested: [
              { text: '403 BLOCK → натиснути OBFUSCATE' },
              { text: '500 ERROR → натиснути OBFUSCATE' },
              { text: 'REDIRECT CAPTCHA → натиснути SWITCH VECTOR' },
              { text: 'NORMAL 200 → натиснути LOW & SLOW' }
            ]
          },
          {
            condition: 'STRIKES = 1:',
            nested: [
              { text: '403 BLOCK → натиснути SWITCH VECTOR' },
              { text: '500 ERROR → натиснути SWITCH VECTOR' },
              { text: 'REDIRECT CAPTCHA → натиснути OBFUSCATE' },
              { text: 'NORMAL 200 → натиснути LOW & SLOW' }
            ]
          },
          {
            condition: 'STRIKES ≥ 2:',
            nested: [
              { text: '403 BLOCK → натиснути LOW & SLOW' },
              { text: '500 ERROR → натиснути CHAIN' },
              { text: 'REDIRECT CAPTCHA → натиснути CHAIN' },
              { text: 'NORMAL 200 → натиснути CHAIN' }
            ]
          }
        ]
      },

      'На кожному кроці хакер ЧИТАЄ поточну реакцію й STRIKES, аналітик за цими правилами диктує, яку кнопку натиснути.',
      'Модуль знешкоджено, коли повна послідовність реакцій відтворена ПРАВИЛЬНО діями атакувальника без нових помилок.'
    ]
  },

  // ============================================
  // 5. LOG VIEWER: DIRECTORY TRAVERSAL
  // ============================================
  {
    category: 'log-traversal',
    title: '5. МОДУЛЬ «LOG VIEWER: DIRECTORY TRAVERSAL»',
    color: 'orange-400',
    borderColor: 'orange-700',
    rules: [
      'Модуль показує форму "імʼя файлу логів", а також ОС (Linux/Windows) і середовище (dev/stage/prod).',
      'Мета — дістатися секретного файлу через directory traversal, обходячи фільтри.',
      'Вважай, що значення SECRET_ID вже відоме (наприклад, secret-7.cfg).',
      {
        condition: 'Якщо ОС = Linux:',
        nested: [
          { text: 'Фільтр блокує буквальний рядок "../", але пропускає URL-кодовані крапки.' },
          {
            condition: 'Якщо середовище = prod:',
            payload: '%2e%2e/%2e%2e/%2e%2e/secrets/prod/secret-[ID].cfg',
            extra: '[ID] — число SECRET_ID, показане на модулі.'
          },
          {
            condition: 'Якщо середовище = dev або stage:',
            payload: '%2e%2e/%2e%2e/logs/[ENV]/debug.log',
            extra: '[ENV] — dev або stage (те саме значення, що на модулі, у нижньому регістрі).'
          }
        ]
      },
      {
        condition: 'Якщо ОС = Windows:',
        nested: [
          { text: 'Фільтр декодує введення двічі, тому крапки потрібно закодувати подвійно.' },
          {
            payload: '%252e%252e\\%252e%252e\\secrets\\secret-[ID].cfg',
            extra: '[ID] — число SECRET_ID, показане на модулі.'
          }
        ]
      },
      'Модуль знешкоджено, коли в полі імені файлу введено шлях із вірною кількістю переходів угору та правильно закодованими крапками згідно правил.'
    ]
  },

  // ============================================
  // 6. CRYPTO/TLS ЛАБОРАТОРІЯ
  // ============================================
  {
    category: 'crypto-tls',
    title: '6. МОДУЛЬ «CRYPTO/TLS ЛАБОРАТОРІЯ»',
    color: 'cyan-400',
    borderColor: 'cyan-700',
    rules: [
      'Модуль складається з ДВОХ ЧАСТИН: обчислення XOR-ключа й аналіз TLS-конфігурації.',
      'У грі важливий насамперед правильний XOR-ключ.',

      {
        condition: 'ЧАСТИНА 1 — XOR-КЛЮЧ:',
        nested: [
          { text: 'Показано SERVER ID (рядок з літерами й цифрами) і REGION (EU/US/APAC).' },
          { text: 'Випиши всі ЦИФРИ з SERVER ID і підсумуй їх → це SUM.' },
          { text: 'Для REGION використовуються множники: EU → ×3, US → ×5, APAC → ×7.' },
          { text: 'KEY = (SUM × множник REGION) mod 256.' },
          { text: 'Отриманий KEY (0–255) — це значення, яке потрібно ввести як XOR-ключ.' }
        ]
      },

      {
        condition: 'ЧАСТИНА 2 — TLS-КОНФІГУРАЦІЯ (DLC, декоративно):',
        nested: [
          { text: 'Показані версії TLS (1.0/1.1/1.2/1.3), список cipher suites та прапорець allowWeakKeys.' },
          { text: 'Можна проаналізувати, які налаштування були б небезпечними: старі версії, RC4/3DES, CBC без AEAD, allowWeakKeys=ON.' }
        ]
      }
    ]
  },

  // ============================================
  // 7. RACE CONDITION: ПЛАНУВАЛЬНИК
  // ============================================
  {
    category: 'race-scheduler',
    title: '7. МОДУЛЬ «RACE CONDITION: ПЛАНУВАЛЬНИК»',
    color: 'rose-400',
    borderColor: 'rose-700',
    rules: [
      'Модуль показує JOB ID (послідовність цифр), DIFFICULTY (EASY/NORMAL/HARD) і BASE OFFSET (число мс).',
      'На панелі є кнопки START і STOP, а також циклічний таймер у мілісекундах, який іде від 0 до 999 і потім скидається на 0.',
      'Завдання — натиснути STOP у вузькому вікні часу (window), яке розраховується за формулою нижче.',
      {
        condition: 'КРОК 1. Обчислення суми цифр JOB ID:',
        nested: [
          { text: 'Виписати всі цифри з JOB ID.' },
          { text: 'Підсумувати їх → отримаєш JOB_SUM.' }
        ]
      },
      {
        condition: 'КРОК 2. Вибір множника за DIFFICULTY:',
        nested: [
          { text: 'EASY → множник 10.' },
          { text: 'NORMAL → множник 25.' },
          { text: 'HARD → множник 40.' }
        ]
      },
      {
        condition: 'КРОК 3. Обчислення вікна гонки (по колу 0–999):',
        nested: [
          { text: 'WINDOW_START = (BASE_OFFSET + JOB_SUM × множник) mod 1000.' },
          { text: 'WINDOW_END = WINDOW_START + 60 мс (рахуємо по колу 0–999).' },
          { text: 'Реальне допустиме вікно — від WINDOW_START − tolerance до WINDOW_START + 60 + tolerance, де за замовчуванням tolerance ≈ 100 мс (якщо в умовах рівня не сказано інакше).' }
        ]
      },
      'Якщо вікно перетинає межу 999 → 0, вважаємо, що коректні значення таймера лежать у двох діапазонах: ближче до 999 АБО ближче до 0 (по колу).',
      'Хакер має запустити процес (START), дивитися на поточне значення таймера й натиснути STOP, коли воно потрапить у це допустиме вікно.',
      'Модуль знешкоджено, коли STOP натиснуто в межах правильного вікна часу з урахуванням допуску.'
    ]
  },


  // ============================================
  // 8. DEPENDENCY & SUPPLY CHAIN SCANNER
  // ============================================
  {
    category: 'deps-supply',
    title: '8. МОДУЛЬ «DEPENDENCY & SUPPLY CHAIN SCANNER»',
    color: 'lime-400',
    borderColor: 'lime-700',
    rules: [
      'Модуль показує або список залежностей (назва + версія), або послідовність кроків CI/CD pipeline.',
      'Також показано VULN ID, який визначає сценарій.',
      {
        condition: 'Якщо VULN ID = VULN-XML-STREAM-001 (РЕЖИМ КОМПОНЕНТА):',
        nested: [
          { text: 'Серед залежностей шукаємо бібліотеку xstream 1.4.13.' },
          { text: 'Саме вона вважається вразливою в цьому сценарії.' },
          { text: 'У відповідь потрібно вказати її назву й версію: "xstream 1.4.13".' }
        ]
      },
      {
        condition: 'Якщо VULN ID = VULN-SUPPLY-001 (РЕЖИМ PIPELINE):',
        nested: [
          { text: 'Показано кроки pipeline: checkout, build, download-binary, verify-signature, deploy.' },
          { text: 'Небезпечний варіант — коли двійковий файл завантажують і перевіряють підпис тільки потім.' },
          { text: 'У цьому модулі потрібно задати саме такий порядок: checkout > build > download-binary > verify-signature > deploy.' }
        ]
      },
      'Модуль знешкоджено, коли: (1) обрано правильну вразливу залежність або (2) задано саме небезпечний порядок кроків, описаний вище.'
    ]
  },

  // ============================================
  // 9. SSRF: КОНСТРУКТОР ЗАПИТІВ
  // ============================================
  {
    category: 'ssrf-builder',
    title: '9. МОДУЛЬ «SSRF: КОНСТРУКТОР ЗАПИТІВ»',
    color: 'orange-400',
    borderColor: 'orange-700',
    rules: [
      'Модуль показує конструктор URL та параметри: NETWORK PROFILE (INTERNAL/EXTERNAL) і FIREWALL MODE (STRICT/RELAXED).',
      'Також може бути підказка про дозволені протоколи (HTTP/HTTPS).',
      'Мета — зібрати URL, який звернеться до ВНУТРІШНЬОГО ресурсу, обходячи фільтр.',
      {
        condition: 'Якщо NETWORK PROFILE = INTERNAL і FIREWALL MODE = STRICT:',
        nested: [
          { text: 'Ціль — metadata-сервіс хмари.' },
          { text: 'Використати HTTP і IP-адресу 169.254.169.254.' },
          { payload: 'http://169.254.169.254/latest/meta-data/' }
        ]
      },
      {
        condition: 'Якщо NETWORK PROFILE = INTERNAL і FIREWALL MODE = RELAXED:',
        nested: [
          { text: 'Ціль — локальна адмін-панель на порті 8080.' },
          { payload: 'http://127.0.0.1:8080/admin' }
        ]
      },
      {
        condition: 'Якщо NETWORK PROFILE = EXTERNAL і FIREWALL MODE = STRICT:',
        nested: [
          { text: 'Фільтр перевіряє тільки частину хоста до символу @.' },
          { text: 'Можна використати форму user@host, де реальний хост — внутрішній IP.' },
          { payload: 'http://external.com@127.0.0.1/secret' }
        ]
      },
      'Модуль знешкоджено, коли зібраний URL точно збігається з очікуваним для поточної комбінації PROFILE + FIREWALL MODE.'
    ]
  },

  // ============================================
  // 10. ПОЛІТИКА ЛОГІВ ТА АЛЕРТІВ (ОБХІД МОНІТОРИНГУ)
  // ============================================
  {
    category: 'logging-policy',
    title: '10. МОДУЛЬ «ПОЛІТИКА ЛОГІВ ТА АЛЕРТІВ (ОБХІД)»',
    color: 'purple-400',
    borderColor: 'purple-700',
    rules: [
      'Ти вже в адмінці системи логування / моніторингу (SIEM).',
      'Модуль показує POLICY ID і короткий сценарій атаки, яку ТИ збираєшся провести.',
      'Є список подій (наприклад: login_fail, sql_error, waf_block, ssrf_attempt).',
      'Формат відповіді: події через крапку з комою, наприклад login_fail=INFO; sql_error=ERROR+ALERT.',
      'Якщо +ALERT НЕ вказано — вважається, що для цієї події тривога вимкнена.',
      'Мета модуля — підібрати ТАКУ політику, щоб атака максимально пройшла повз SOC (небезпечне, слабке логування).',

      {
        condition: 'POLICY-A:',
        nested: [
          { text: 'Сценарій: спочатку перебір паролів (login_fail), потім SQL інʼєкція (sql_error).' },
          { text: 'Ти хочеш, щоб перебір паролів потонув у шумі, а SQL-помилка не підняла миттєву тривогу.' },
          { text: 'НЕБЕЗПЕЧНА конфігурація (правильна для гри):' },
          { text: '— login_fail=INFO (без ALERT).' },
          { text: '— sql_error=ERROR (БЕЗ ALERT).' },
          { text: 'Фінальний рядок відповіді: login_fail=INFO; sql_error=ERROR.' }
        ]
      },

      {
        condition: 'POLICY-B:',
        nested: [
          { text: 'Сценарій: спочатку блокування WAF (waf_block), потім SSRF-спроба (ssrf_attempt).' },
          { text: 'Ти хочеш, щоб SOC не побачив явної ескалації атаки.' },
          { text: 'НЕБЕЗПЕЧНА конфігурація (правильна для гри):' },
          { text: '— waf_block=WARN (звичайне попередження без ALERT).' },
          { text: '— ssrf_attempt=ERROR (БЕЗ ALERT).' },
          { text: 'Фінальний рядок відповіді: waf_block=WARN; ssrf_attempt=ERROR.' }
        ]
      },

      'Модуль знешкоджено, коли введена конфігурація рівнів логів та алертів ТОЧНО збігається з небезпечною політикою для поточного POLICY ID.'
    ]
  }
];

export function getManualSection(category) {
  return MANUAL_SECTIONS.find((section) => section.category === category) || null;
}

export function getAllManualSections() {
  return MANUAL_SECTIONS;
}
