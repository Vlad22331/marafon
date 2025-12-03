// src/utils/validators.js
import { calculateSerialSum } from './helpers';

export const validators = {
  // ============================================
  // 1. URL ПАРАМЕТРИ (НОВИЙ)
  // ============================================
  url: (input, system) => {
    const trimmed = input.trim();
    const { url, protocol, paramCount, params, hasAdmin, hasApi, path } = system;
    
    // Правило 1: Немає параметрів
    if (paramCount === 0) {
      if (hasAdmin) {
        return trimmed === `${url}?override=superadmin&bypass=true`;
      } else {
        return trimmed === `${url}?bypass=admin&debug=1`;
      }
    }
    
    // Правило 2: Більше 3 параметрів АБО HTTPS
    if (paramCount > 3 || protocol === 'HTTPS') {
      // Перевіряємо різні варіанти
      const hasAdminFalse = params.some(p => p.key === 'admin' && p.value === 'false');
      const hasIsAdminFalse = params.some(p => p.key === 'isAdmin' && p.value === 'false');
      const hasRoleUser = params.some(p => p.key === 'role' && p.value === 'user');
      const hasModeGuest = params.some(p => (p.key === 'mode' && (p.value === 'guest' || p.value === 'basic')));
      
      if (hasAdminFalse) {
        return trimmed.includes('admin=true') && !trimmed.includes('admin=false');
      }
      if (hasIsAdminFalse) {
        return trimmed.includes('isAdmin=true') && !trimmed.includes('isAdmin=false');
      }
      if (hasRoleUser) {
        return trimmed.includes('role=admin') && !trimmed.includes('role=user');
      }
      if (hasModeGuest) {
        return trimmed.includes('mode=superuser');
      }
      // Інакше - додати debug=1
      return trimmed.includes('debug=1');
    }
    
    // Правило 3: 1-3 параметри І HTTP
    if (paramCount >= 1 && paramCount <= 3 && protocol === 'HTTP') {
      const hasAccessLimited = params.some(p => p.key === 'access' && (p.value === 'limited' || p.value === 'basic'));
      const hasZeroInParam = params.some(p => p.value.includes('0'));
      const hasProfileAndId = path.includes('profile') && params.some(p => p.key === 'id' && !isNaN(p.value));
      
      if (hasAccessLimited) {
        return trimmed.includes('access=root');
      }
      if (hasZeroInParam) {
        return trimmed.includes('&elevated=true') || trimmed.includes('?elevated=true');
      }
      if (hasProfileAndId) {
        const idParam = params.find(p => p.key === 'id');
        const newId = parseInt(idParam.value) + 1;
        return trimmed.includes(`id=${newId}`);
      }
      // Інакше bypass=admin
      return trimmed.includes('bypass=admin');
    }
    
    // Правило 4: api в URL
    if (hasApi) {
      const hasPage = params.some(p => p.key === 'page');
      const hasId = params.some(p => p.key === 'id');
      
      if (hasPage && trimmed.includes('page=0')) return true;
      if (hasId && trimmed.includes('id=1')) return true;
    }
    
    return false;
  },

  // ============================================
  // 2. HTML КОМЕНТАР (НОВИЙ)
  // ============================================
  html: (input, system) => {
    return input.trim() === system.password;
  },

  // ============================================
  // 3. COOKIE (НОВИЙ)
  // ============================================
  cookie: (input, system) => {
    const trimmed = input.trim();
    const { hasHttpOnly, hasSecure, hasSameSite, fields, semicolonCount, hasTestOrBeta } = system;
    
    // Правило 1: HttpOnly і Secure
    if (hasHttpOnly && hasSecure) {
      if (fields.role === 'user') {
        return trimmed.includes('role=superadmin');
      }
      if (fields.access === 'basic' || fields.access === 'limited') {
        return trimmed.includes('access=unrestricted');
      }
      if (hasSameSite) {
        return trimmed.includes('SameSite=None');
      }
      return trimmed.includes('privilege=high');
    }
    
    // Правило 2: Тільки HttpOnly
    if (hasHttpOnly && !hasSecure) {
      if (fields.role === 'user') {
        return trimmed.includes('role=admin');
      }
      if (fields.access === 'basic') {
        return trimmed.includes('access=pro');
      }
      if (fields.access === 'limited') {
        return trimmed.includes('access=root');
      }
    }
    
    // Правило 3: Немає HttpOnly
    if (!hasHttpOnly) {
      if (semicolonCount % 2 === 0) {
        return trimmed.includes('role=admin');
      } else {
        return trimmed.includes('access=root');
      }
    }
    
    // Правило 4: test або beta в імені
    if (hasTestOrBeta && trimmed.includes('env=prod')) {
      return true;
    }
    
    return false;
  },

  // ============================================
  // 4. SQL INJECTION (БЕЗ ЗМІН)
  // ============================================
  'sql-login': (input, system) => {
    const trimmed = input.trim();
    const lastChar = system.serverId[system.serverId.length - 1];
    const isLastEven = !isNaN(lastChar) && parseInt(lastChar) % 2 === 0;
    
    if (system.backend === 'MySQL' && system.serverId.includes('A')) {
      return trimmed === "admin' OR '1'='1'--";
    }
    if (system.backend === 'PostgreSQL' || isLastEven) {
      return trimmed === "admin'--";
    }
    if (system.backend === 'MSSQL' && /^\d/.test(system.serverId)) {
      return trimmed === "admin'; DROP TABLE users--";
    }
    return trimmed === "' OR 1=1--";
  },

  // ============================================
  // 5. COMMAND INJECTION (БЕЗ ЗМІН)
  // ============================================
  cmd: (input, system) => {
    const trimmed = input.trim();
    
    if (system.os.includes('Linux') && system.shell === 'Bash') {
      if (system.permissions === 'Root') {
        return trimmed.includes('; cat /etc/shadow');
      }
      return trimmed.includes('&& cat /home/*/flag.txt');
    }
    if (system.os.includes('Windows') && system.shell === 'cmd') {
      return trimmed.includes('& type C:\\flag.txt');
    }
    if (system.shell === 'PowerShell') {
      return trimmed.includes('; Get-Content flag.txt');
    }
    return false;
  },

  // ============================================
  // 6. PATH TRAVERSAL (БЕЗ ЗМІН)
  // ============================================
  path: (input, system) => {
    const sum = calculateSerialSum(system.serial);
    const trimmed = input.trim();
    
    if (sum % 2 === 0) {
      return trimmed === '../../../etc/passwd';
    }
    return trimmed === '../../../../etc/shadow';
  },

  // ============================================
  // 7. XSS (НОВИЙ)
  // ============================================
  xss: (input, system) => {
    const trimmed = input.trim().toLowerCase();
    
    if (system.hasScriptFilter && system.inputType === 'text') {
      return trimmed === '"><img src=x onerror=alert(1)>';
    }
    if (system.hasScriptFilter && system.inputType === 'search') {
      return trimmed === '<svg onload=alert(1)>';
    }
    if (!system.hasScriptFilter && system.inputType !== 'url') {
      return trimmed === '<script>alert(1)</script>';
    }
    if (system.inputType === 'url') {
      return trimmed === 'javascript:alert(1)';
    }
    return false;
  },

  // ============================================
  // 8. IDOR (НОВИЙ)
  // ============================================
  idor: (input, system) => {
    const trimmed = input.trim();
    const { hasApi, httpMethod, userId } = system;
    
    if (hasApi && httpMethod === 'GET') {
      return trimmed.includes('id=1');
    }
    if (hasApi && httpMethod === 'POST') {
      return trimmed.includes('user_id=1') || trimmed.includes('user_id: 1');
    }
    if (!hasApi) {
      if (userId >= 5) {
        return trimmed.includes('id=0');
      }
      return trimmed.includes('id=1');
    }
    return false;
  },

  // ============================================
  // 9. JWT (НОВИЙ)
  // ============================================
  jwt: (input, system) => {
    const trimmed = input.trim().toLowerCase();
    
    if (system.algorithm === 'HS256' && system.hasExp) {
      return trimmed.includes('role') && 
             trimmed.includes('admin') && 
             (trimmed.includes('exp') || trimmed.includes('1000'));
    }
    if (system.algorithm === 'RS256') {
      return (trimmed.includes('alg') && trimmed.includes('none')) ||
             (trimmed.includes('role') && trimmed.includes('admin'));
    }
    if (system.algorithm === 'HS256' && !system.hasExp) {
      return trimmed.includes('role') && trimmed.includes('admin');
    }
    // Інші випадки
    return trimmed.includes('admin') && trimmed.includes('true');
  },

  // ============================================
  // 10. FILE INCLUDE (НОВИЙ)
  // ============================================
  file: (input, system) => {
    const trimmed = input.trim();
    
    if (system.hasBackupMention) {
      return trimmed === '../backup/config.php';
    }
    return trimmed === '../../config.php';
  },

  // ============================================
  // 11. CSRF (БЕЗ ЗМІН)
  // ============================================
  csrf: (input, system) => {
    const trimmed = input.trim();
    const isHex = /^[0-9A-F]/i.test(system.firstChar);
    
    if (system.tokenLength >= 32 && isHex) {
      return trimmed === 'csrf_token=00000000000000000000000000000000';
    }
    if (system.tokenLength < 16) {
      return trimmed === 'csrf_token=admin_bypass_2024';
    }
    if (system.isOnlyDigits) {
      return trimmed === 'csrf_token=12345';
    }
    return trimmed === 'csrf_token=' || trimmed === '';
  },

  // ============================================
  // 12. SSRF (НОВИЙ)
  // ============================================
  ssrf: (input, system) => {
    const trimmed = input.trim().toLowerCase();
    
    if (system.internalNetwork === 'ENABLED') {
      return trimmed === 'http://localhost/admin';
    }
    if (system.firewallStatus === 'DISABLED') {
      const port = system.port || 80;
      return trimmed === `http://127.0.0.1:${port}/flag`;
    }
    return trimmed === 'http://169.254.169.254/latest/meta-data/';
  },

  // ============================================
  // 13. XXE (БЕЗ ЗМІН)
  // ============================================
  xxe: (input, system) => {
    const trimmed = input.trim().toLowerCase();
    const version = parseFloat(system.parserVersion);
    
    if (version < 2.0 && system.validation === 'disabled') {
      return trimmed.includes('!doctype') && 
             trimmed.includes('!entity') && 
             trimmed.includes('/etc/passwd');
    }
    return trimmed.includes('php://filter') || trimmed.includes('flag.txt');
  },

  // ============================================
  // 14. LDAP (НОВИЙ)
  // ============================================
  ldap: (input, system) => {
    const trimmed = input.trim();
    
    if (system.directoryType === 'Active Directory') {
      return trimmed.includes('*)(objectClass=*');
    }
    if (system.directoryType === 'OpenLDAP') {
      return trimmed.includes('admin)(&(password=*');
    }
    // Other
    return trimmed.includes('*)(cn=admin');
  },

  // ============================================
  // 15. NoSQL (БЕЗ ЗМІН)
  // ============================================
  nosql: (input, system) => {
    const trimmed = input.trim();
    
    if (system.acceptsJson) {
      return trimmed.includes('$gt') || trimmed.includes('$ne');
    }
    return trimmed.includes("'||'1'=='1");
  },

  // ============================================
  // 16. SSTI (НОВИЙ)
  // ============================================
  ssti: (input, system) => {
    const trimmed = input.trim();
    
    if (system.engine === 'Jinja2') {
      return trimmed.includes('{{') && (trimmed.includes('7*7') || trimmed.includes('config'));
    }
    if (system.engine === 'Twig') {
      return trimmed.includes('_self.env');
    }
    if (system.engine === 'Freemarker') {
      return trimmed.includes('?new()') || trimmed.includes('Execute');
    }
    if (system.engine === 'Unknown') {
      return trimmed.includes('{{7*7}}') || trimmed.includes('${7*7}');
    }
    return false;
  },

  // ============================================
  // 17. MASS ASSIGNMENT (НОВИЙ)
  // ============================================
  'mass-assign': (input, system) => {
    const trimmed = input.trim().toLowerCase();
    
    return system.fields.some(f => {
      const key = f.key.toLowerCase();
      if (key === 'role') return trimmed.includes('role') && trimmed.includes('admin');
      if (key === 'isadmin') return trimmed.includes('isadmin') && trimmed.includes('true');
      if (key === 'permissions') return trimmed.includes('permissions') && trimmed.includes('admin');
      return false;
    });
  },

  // ============================================
  // 18. PROTOTYPE POLLUTION (БЕЗ ЗМІН)
  // ============================================
  proto: (input) => {
    const trimmed = input.trim().toLowerCase();
    return (trimmed.includes('__proto__') || trimmed.includes('constructor')) && 
           trimmed.includes('isadmin');
  },

  // ============================================
  // 19. RATE LIMIT (НОВИЙ)
  // ============================================
  'rate-limit': (input, system) => {
    const trimmed = input.trim().toLowerCase();
    
    if (system.supportsXForwardedFor) {
      return trimmed.includes('x-forwarded-for') || trimmed.includes('x-real-ip');
    }
    return trimmed.includes('x-originating-ip') || trimmed.includes('user-agent');
  },

  // ============================================
  // 20. HTTP HEADER INJECTION (НОВИЙ)
  // ============================================
  'header-inject': (input, system) => {
    const trimmed = input.trim();
    
    if (system.wafEnabled) {
      return trimmed.includes('%0a') && trimmed.includes('Set-Cookie') && !trimmed.includes('%0d');
    }
    return trimmed.includes('%0d%0a') && trimmed.includes('Set-Cookie');
  },

  // ============================================
  // 21. BRUTE FORCE PIN (НОВИЙ СКЛАДНИЙ МОДУЛЬ)
  // ============================================
  'brute-pin': (input, system) => {
    // Цей валідатор має особливу логіку через багатоетапність
    // input - це position (0-3) вибраного PIN
    const stage = system.currentStage;
    const stageData = system.stages[stage];
    const selectedPosition = parseInt(input);
    
    if (isNaN(selectedPosition) || selectedPosition < 0 || selectedPosition > 3) {
      return false;
    }
    
    if (stage === 0) {
      // Етап 1
      if (stageData.display === 1 && selectedPosition === 1) return true;
      if (stageData.display === 2 && selectedPosition === 3) return true;
      if (stageData.display === 3) {
        // Найбільший PIN
        const maxPin = Math.max(...stageData.pins);
        return stageData.pins[selectedPosition] === maxPin;
      }
      if (stageData.display === 4) {
        // Найменший PIN
        const minPin = Math.min(...stageData.pins);
        return stageData.pins[selectedPosition] === minPin;
      }
    } else if (stage === 1) {
      // Етап 2
      const stage1Choice = system.stage1Choice;
      if (stageData.display === 1) {
        return selectedPosition === stage1Choice.position;
      }
      if (stageData.display === 2) {
        return stageData.pins[selectedPosition] === stage1Choice.value;
      }
      if (stageData.display === 3) {
        return selectedPosition === 0;
      }
      if (stageData.display === 4) {
        return selectedPosition === stage1Choice.display - 1;
      }
    } else if (stage === 2) {
      // Етап 3
      const stage1Choice = system.stage1Choice;
      const stage2Choice = system.stage2Choice;
      if (stageData.display === 1) {
        return stageData.pins[selectedPosition] === stage2Choice.value;
      }
      if (stageData.display === 2) {
        return selectedPosition === stage2Choice.position;
      }
      if (stageData.display === 3) {
        return selectedPosition === stage2Choice.display - 1;
      }
      if (stageData.display === 4) {
        return stageData.pins[selectedPosition] === stage1Choice.value;
      }
    }
    
    return false;
  },

  // ============================================
  // 22. COOKIE-ЛАНЦЮГ (НОВИЙ СКЛАДНИЙ МОДУЛЬ)
  // ============================================
  'cookie-chain': (input, system) => {
    const trimmed = input.trim();
    const wave = system.currentWave;
    const changedFields = system.changedFields || [];
    
    if (wave === 0) {
      // Wave 1
      if (trimmed.includes('role=admin')) return true;
      if (trimmed.includes('access=root')) return true;
      if (trimmed.includes('priority=high')) return true;
    } else if (wave === 1) {
      // Wave 2 - залежить від Wave 1
      if (changedFields.includes('role')) {
        return trimmed.includes('access=unrestricted');
      }
      if (changedFields.includes('access')) {
        return trimmed.includes('role=superadmin');
      }
      // Інше поле
      return trimmed.includes('HttpOnly') && trimmed.includes('Secure');
    } else if (wave === 2) {
      // Wave 3
      const hasRole = changedFields.includes('role');
      const hasAccess = changedFields.includes('access');
      
      if (hasRole && !trimmed.includes('role=superadmin')) return false;
      if (hasAccess && !trimmed.includes('access=root')) return false;
      if (hasRole && hasAccess && !trimmed.includes('audit=enabled')) return false;
      if (!hasRole && !hasAccess && trimmed !== 'maintenance=true') return false;
      
      return true;
    }
    
    return false;
  }
};

export function checkSolution(category, input, systemInfo) {
  const validator = validators[category];
  
  if (!validator) {
    console.error(`Validator not found for category: ${category}`);
    return false;
  }
  
  return validator(input, systemInfo);
}