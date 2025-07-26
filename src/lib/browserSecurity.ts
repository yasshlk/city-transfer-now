// Browser security utilities to protect against inspection

// Disable right-click context menu in production
export const disableContextMenu = () => {
  if (typeof window === 'undefined' || import.meta.env.DEV) return;

  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    return false;
  });
};

// Disable F12, Ctrl+Shift+I, Ctrl+U, Ctrl+Shift+C in production
export const disableDeveloperTools = () => {
  if (typeof window === 'undefined' || import.meta.env.DEV) return;

  document.addEventListener('keydown', (e) => {
    // F12
    if (e.key === 'F12') {
      e.preventDefault();
      return false;
    }
    
    // Ctrl+Shift+I (Developer Tools)
    if (e.ctrlKey && e.shiftKey && e.key === 'I') {
      e.preventDefault();
      return false;
    }
    
    // Ctrl+U (View Source)
    if (e.ctrlKey && e.key === 'u') {
      e.preventDefault();
      return false;
    }
    
    // Ctrl+Shift+C (Inspect Element)
    if (e.ctrlKey && e.shiftKey && e.key === 'C') {
      e.preventDefault();
      return false;
    }
  });
};

// Disable text selection in production
export const disableTextSelection = () => {
  if (typeof window === 'undefined' || import.meta.env.DEV) return;

  document.addEventListener('selectstart', (e) => {
    e.preventDefault();
    return false;
  });
};

// Clear console in production
export const clearConsoleInProduction = () => {
  if (typeof window === 'undefined' || import.meta.env.DEV) return;

  // Clear console periodically
  setInterval(() => {
    console.clear();
  }, 1000);

  // Override console methods to prevent logging
  console.log = () => {};
  console.info = () => {};
  console.warn = () => {};
  console.error = () => {};
  console.debug = () => {};
};

// Disable network tab inspection (basic attempt)
export const disableNetworkInspection = () => {
  if (typeof window === 'undefined' || import.meta.env.DEV) return;

  // Override performance API to hide network requests
  const originalGetEntries = performance.getEntries;
  performance.getEntries = function() {
    const entries = originalGetEntries.call(this);
    return entries.filter(entry => {
      const url = entry.name || '';
      return !url.includes('supabase.co') && 
             !url.includes('stripe.com') && 
             !url.includes('api.stripe.com');
    });
  };

  // Override fetch to hide sensitive requests
  const originalFetch = window.fetch;
  window.fetch = function(...args) {
    const url = typeof args[0] === 'string' ? args[0] : args[0].toString();
    
    // Hide sensitive requests from performance API
    if (url.includes('supabase.co') || url.includes('stripe.com')) {
      // Create a custom performance entry that doesn't show the real URL
      const entry = {
        name: '[SECURE_API]',
        entryType: 'resource',
        startTime: performance.now(),
        duration: 0
      };
      
      // Add to performance entries but with masked name
      Object.defineProperty(entry, 'name', {
        value: '[SECURE_API]',
        writable: false
      });
    }
    
    return originalFetch.apply(this, args);
  };
};

// Initialize all browser security measures
export const initializeBrowserSecurity = () => {
  if (import.meta.env.PROD) {
    disableContextMenu();
    disableDeveloperTools();
    disableTextSelection();
    clearConsoleInProduction();
    disableNetworkInspection();
  }
}; 