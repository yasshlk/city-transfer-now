// Secure logger utility to prevent sensitive information exposure
const isDevelopment = import.meta.env.DEV;
const isProduction = import.meta.env.PROD;

// Sensitive patterns that should never be logged
const sensitivePatterns = [
  /VITE_SUPABASE_URL/,
  /VITE_SUPABASE_ANON_KEY/,
  /VITE_STRIPE_SECRET_KEY/,
  /VITE_STRIPE_PUBLISHABLE_KEY/,
  /supabase\.co/,
  /sk_/,
  /pk_/,
  /anon_key/,
  /service_role/,
  /password/,
  /secret/,
  /key/,
  /token/,
  /api_key/,
  /private_key/
];

// Check if a message contains sensitive information
const containsSensitiveInfo = (message: unknown): boolean => {
  const messageStr = typeof message === 'string' ? message : JSON.stringify(message);
  return sensitivePatterns.some(pattern => pattern.test(messageStr));
};

// Sanitize message to remove sensitive information
const sanitizeMessage = (message: unknown): unknown => {
  if (typeof message === 'string') {
    return message.replace(/https:\/\/[^.]+\.supabase\.co/g, '[SUPABASE_URL]')
                 .replace(/[a-zA-Z0-9]{40,}/g, '[API_KEY]')
                 .replace(/sk_[a-zA-Z0-9]+/g, '[STRIPE_SECRET]')
                 .replace(/pk_[a-zA-Z0-9]+/g, '[STRIPE_PUBLIC]');
  }
  return message;
};

// Secure logger class
class SecureLogger {
  private log(level: string, message: unknown, ...args: unknown[]) {
    // Don't log sensitive information
    if (containsSensitiveInfo(message) || args.some(containsSensitiveInfo)) {
      console.warn(`🚫 [${level}] Sensitive information detected - logging blocked`);
      return;
    }

    // Sanitize messages in production
    const sanitizedMessage = isProduction ? sanitizeMessage(message) : message;
    const sanitizedArgs = isProduction ? args.map(sanitizeMessage) : args;

    // Only log in development or if explicitly enabled
    if (isDevelopment) {
      switch (level.toLowerCase()) {
        case 'info':
          console.info(`[${level}]`, sanitizedMessage, ...sanitizedArgs);
          break;
        case 'warn':
          console.warn(`[${level}]`, sanitizedMessage, ...sanitizedArgs);
          break;
        case 'error':
          console.error(`[${level}]`, sanitizedMessage, ...sanitizedArgs);
          break;
        case 'debug':
          console.debug(`[${level}]`, sanitizedMessage, ...sanitizedArgs);
          break;
        default:
          console.log(`[${level}]`, sanitizedMessage, ...sanitizedArgs);
      }
    }
  }

  info(message: unknown, ...args: unknown[]) {
    this.log('INFO', message, ...args);
  }

  warn(message: unknown, ...args: unknown[]) {
    this.log('WARN', message, ...args);
  }

  error(message: unknown, ...args: unknown[]) {
    // Always log errors, but sanitize sensitive info
    const sanitizedMessage = sanitizeMessage(message);
    const sanitizedArgs = args.map(sanitizeMessage);
    console.error(`[ERROR]`, sanitizedMessage, ...sanitizedArgs);
  }

  debug(message: unknown, ...args: unknown[]) {
    // Only log debug messages in development
    if (isDevelopment) {
      this.log('DEBUG', message, ...args);
    }
  }

  // Special method for API calls that might contain sensitive data
  apiCall(endpoint: string, method: string, success: boolean, error?: unknown) {
    const message = `API ${method} ${endpoint} - ${success ? 'SUCCESS' : 'FAILED'}`;
    if (success) {
      this.info(message);
    } else {
      this.error(message, error ? sanitizeMessage(error) : '');
    }
  }
}

export const logger = new SecureLogger(); 