// src/utils/validators.js
import { isEven, calculateSerialSum } from './helpers';

/**
 * Валідатори для кожної категорії модулів
 * Кожен валідатор приймає (input, systemInfo) і повертає boolean
 */

export const validators = {
  // 1. URL параметри
  url: (input, system) => {
    return input.trim() === system.expected;
  },

  // 2. HTML коментар (пароль)
  html: (input, system) => {
    return input.trim() === system.pass;
  },

  // 3. Cookie роль
  cookie: (input, system) => {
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
        return trimmed.includes('; cat /etc/shadow');
      }
      return trimmed.includes('&& cat /home/*/flag.txt');
    }
    if (system.os.includes('Windows')) {
      return trimmed.includes('& type C:\\flag.txt');
    }
    if (system.shell === 'PowerShell') {
      return trimmed.includes('; Get-Content flag.txt');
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
    return trimmed === 'csrf_token=' || trimmed === '';
  },

  // 12. SSRF
  ssrf: (input, system) => {
    const trimmed = input.trim().toLowerCase();
    
    if (system.internalNetwork === 'ENABLED') {
      return trimmed.includes('localhost') && trimmed.includes('admin');
    }
    if (system.firewallStatus === 'DISABLED') {
      return trimmed.includes('127.0.0.1') && trimmed.includes(system.port.toString());
    }
    return trimmed.includes('169.254.169.254');
  },

  // 13. XXE
  xxe: (input, system) => {
    const trimmed = input.trim().toLowerCase();
    const isOldParser = parseFloat(system.parserVersion) < 2.0;
    
    if (isOldParser && system.validation === 'disabled') {
      return trimmed.includes('!doctype') && 
             trimmed.includes('!entity') && 
             trimmed.includes('/etc/passwd');
    }
    return trimmed.includes('php://filter') || trimmed.includes('flag.txt');
  },

  // 14. LDAP Injection
  ldap: (input, system) => {
    const trimmed = input.trim();
    
    if (system.directoryType === 'Active Directory') {
      return trimmed.includes('*)(objectClass=*');
    }
    return trimmed.includes('admin)(&(password=*') || 
           trimmed.includes('*)(cn=admin');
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
      return trimmed.includes('{{') && 
             (trimmed.includes('config') || trimmed.includes('7*7'));
    }
    if (system.engine === 'Twig') {
      return trimmed.includes('_self.env');
    }
    if (system.engine === 'Freemarker') {
      return trimmed.includes('?new()');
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
      return trimmed.includes('x-forwarded-for') || 
             trimmed.includes('x-real-ip');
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