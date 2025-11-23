'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  initializeWalletConnect,
  createSession,
  disconnectWalletConnect,
  getConnectedAddresses,
  checkExistingSession,
} from '../lib/walletConnect';

interface WalletContextType {
  isConnected: boolean;
  isLoading: boolean;
  address: string | null;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  clearError: () => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [walletConnected, setWalletConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    
    const restoreSession = async () => {
      try {
        const existingSession = await checkExistingSession();
        if (existingSession && mounted) {
          const addresses = await getConnectedAddresses();
          if (addresses.length > 0 && mounted) {
            setAddress(addresses[0]);
            setWalletConnected(true);
          }
        }
      } catch (err) {
        console.error('Failed to restore session:', err);
      }
    };

    restoreSession();
    
    return () => {
      mounted = false;
    };
  }, []);

  const connect = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('[WalletContext] Starting connection...');
      await initializeWalletConnect();
      console.log('[WalletContext] WalletConnect initialized');
      
      await createSession();
      console.log('[WalletContext] Session created');
      
      const addresses = await getConnectedAddresses();
      console.log('[WalletContext] Addresses received:', addresses);

      if (addresses.length > 0) {
        setAddress(addresses[0]);
        setWalletConnected(true);
        console.log('[WalletContext] Connected with address:', addresses[0]);
      } else {
        throw new Error('No addresses returned from wallet');
      }
    } catch (err) {
      console.error('[WalletContext] Connection error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to connect wallet';
      setError(errorMessage);
      setWalletConnected(false);
      setAddress(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      await disconnectWalletConnect();
      setWalletConnected(false);
      setAddress(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to disconnect wallet';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <WalletContext.Provider
      value={{
        isConnected: walletConnected,
        isLoading,
        address,
        error,
        connect,
        disconnect,
        clearError,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
