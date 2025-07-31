import React, { createContext, useContext, useState, ReactNode } from 'react';
import { MobileLoadingScreen } from './MobileLoadingScreen';

interface LoadingContextType {
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  loadingMessage: string;
  setLoadingMessage: (message: string) => void;
  showLoadingScreen: () => void;
  hideLoadingScreen: () => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

interface MobileLoadingProviderProps {
  children: ReactNode;
}

export function MobileLoadingProvider({ children }: MobileLoadingProviderProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Loading...');

  const showLoadingScreen = () => setIsLoading(true);
  const hideLoadingScreen = () => setIsLoading(false);

  return (
    <LoadingContext.Provider
      value={{
        isLoading,
        setIsLoading,
        loadingMessage,
        setLoadingMessage,
        showLoadingScreen,
        hideLoadingScreen,
      }}
    >
      {isLoading ? <MobileLoadingScreen /> : children}
    </LoadingContext.Provider>
  );
}

export function useMobileLoading() {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useMobileLoading must be used within a MobileLoadingProvider');
  }
  return context;
}

// Hook for managing loading states with automatic timeout
export function useLoadingWithTimeout(timeoutMs: number = 10000) {
  const { setIsLoading, setLoadingMessage } = useMobileLoading();

  const startLoading = (message: string = 'Loading...') => {
    setLoadingMessage(message);
    setIsLoading(true);

    // Auto-hide after timeout
    setTimeout(() => {
      setIsLoading(false);
    }, timeoutMs);
  };

  const stopLoading = () => {
    setIsLoading(false);
  };

  return { startLoading, stopLoading };
} 