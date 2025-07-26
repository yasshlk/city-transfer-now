// Security configuration and validation utilities

// Environment validation
export const validateEnvironment = () => {
  const requiredVars = [
    'VITE_SUPABASE_URL',
    'VITE_SUPABASE_ANON_KEY',
    'VITE_STRIPE_PUBLISHABLE_KEY'
  ];

  const missingVars = requiredVars.filter(varName => {
    const value = import.meta.env[varName];
    return !value || value.includes('your-') || value.includes('placeholder');
  });

  if (missingVars.length > 0) {
    console.warn('⚠️ Missing or invalid environment variables:', missingVars);
    return false;
  }

  return true;
};

// Sanitize sensitive data for logging
export const sanitizeForLogging = (data: unknown): unknown => {
  if (typeof data === 'string') {
    return data
      .replace(/https:\/\/[^.]+\.supabase\.co/g, '[SUPABASE_URL]')
      .replace(/[a-zA-Z0-9]{40,}/g, '[API_KEY]')
      .replace(/sk_[a-zA-Z0-9]+/g, '[STRIPE_SECRET]')
      .replace(/pk_[a-zA-Z0-9]+/g, '[STRIPE_PUBLIC]')
      .replace(/eyJ[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*/g, '[JWT_TOKEN]');
  }
  
  if (typeof data === 'object' && data !== null) {
    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      if (key.toLowerCase().includes('key') || key.toLowerCase().includes('token') || key.toLowerCase().includes('secret')) {
        sanitized[key] = '[REDACTED]';
      } else {
        sanitized[key] = sanitizeForLogging(value);
      }
    }
    return sanitized;
  }
  
  return data;
};

// Check if data contains sensitive information
export const containsSensitiveData = (data: unknown): boolean => {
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
    /eyJ[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*/,
    /[a-zA-Z0-9]{40,}/
  ];

  const dataStr = typeof data === 'string' ? data : JSON.stringify(data);
  return sensitivePatterns.some(pattern => pattern.test(dataStr));
};

// Production environment check
export const isProduction = import.meta.env.PROD;
export const isDevelopment = import.meta.env.DEV;

// Security headers for production
export const getSecurityHeaders = () => {
  if (!isProduction) return {};
  
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://*.supabase.co https://api.stripe.com;"
  };
}; 