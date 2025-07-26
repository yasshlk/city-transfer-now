// Network security utilities to mask external API calls

// Mask sensitive URLs in network requests
export const maskSensitiveUrls = (url: string): string => {
  return url
    .replace(/https:\/\/[^.]+\.supabase\.co/g, '[SUPABASE_API]')
    .replace(/https:\/\/api\.stripe\.com/g, '[STRIPE_API]')
    .replace(/https:\/\/js\.stripe\.com/g, '[STRIPE_JS]')
    .replace(/https:\/\/checkout\.stripe\.com/g, '[STRIPE_CHECKOUT]');
};

// Intercept and mask fetch requests
export const setupNetworkInterception = () => {
  if (typeof window === 'undefined') return;

  // Store original fetch
  const originalFetch = window.fetch;
  
  // Override fetch to mask sensitive URLs in console
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.toString();
    const maskedUrl = maskSensitiveUrls(url);
    
    // Log masked request in development
    if (import.meta.env.DEV) {
      console.log(`🌐 [NETWORK] ${init?.method || 'GET'} ${maskedUrl}`);
    }
    
    try {
      const response = await originalFetch(input, init);
      
      // Log masked response in development
      if (import.meta.env.DEV) {
        console.log(`✅ [NETWORK] ${response.status} ${maskedUrl}`);
      }
      
      return response;
    } catch (error) {
      // Log masked error in development
      if (import.meta.env.DEV) {
        console.error(`❌ [NETWORK] Error ${maskedUrl}:`, error);
      }
      throw error;
    }
  };

  // Override XMLHttpRequest to mask sensitive URLs
  const originalXHROpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method: string, url: string, ...args: unknown[]) {
    const maskedUrl = maskSensitiveUrls(url);
    
    if (import.meta.env.DEV) {
      console.log(`🌐 [XHR] ${method} ${maskedUrl}`);
    }
    
    return originalXHROpen.call(this, method, url, ...args);
  };
};

// Disable browser's network logging for sensitive domains
export const disableNetworkLogging = () => {
  if (typeof window === 'undefined') return;

  // Override console methods to filter out sensitive network info
  const originalLog = console.log;
  const originalInfo = console.info;
  const originalWarn = console.warn;
  const originalError = console.error;

  const sensitivePatterns = [
    /supabase\.co/,
    /stripe\.com/,
    /api\.stripe\.com/,
    /js\.stripe\.com/,
    /checkout\.stripe\.com/,
    /VITE_SUPABASE_URL/,
    /VITE_STRIPE_PUBLISHABLE_KEY/
  ];

  const shouldBlock = (message: unknown): boolean => {
    const messageStr = typeof message === 'string' ? message : JSON.stringify(message);
    return sensitivePatterns.some(pattern => pattern.test(messageStr));
  };

  console.log = (...args: unknown[]) => {
    if (!args.some(shouldBlock)) {
      originalLog.apply(console, args);
    }
  };

  console.info = (...args: unknown[]) => {
    if (!args.some(shouldBlock)) {
      originalInfo.apply(console, args);
    }
  };

  console.warn = (...args: unknown[]) => {
    if (!args.some(shouldBlock)) {
      originalWarn.apply(console, args);
    }
  };

  console.error = (...args: unknown[]) => {
    if (!args.some(shouldBlock)) {
      originalError.apply(console, args);
    }
  };
};

// Initialize network security
export const initializeNetworkSecurity = () => {
  setupNetworkInterception();
  disableNetworkLogging();
}; 