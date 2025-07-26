import { createRoot } from 'react-dom/client'
import { LanguageProvider } from '@/contexts/LanguageContext'
import App from './App.tsx'
import './index.css'
import { initializeNetworkSecurity } from './lib/networkSecurity'
import { initializeBrowserSecurity } from './lib/browserSecurity'

// Initialize security measures
initializeNetworkSecurity();
initializeBrowserSecurity();

createRoot(document.getElementById("root")!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>
);
