'use client';

import React from 'react';
import { useWallet } from '../context/WalletContext';

function truncateAddress(address: string): string {
  if (!address) return '';
  
  // Handle bitcoincash: prefix
  const cleanAddress = address.replace('bitcoincash:', '');
  
  if (cleanAddress.length <= 12) return address;
  
  const prefix = address.startsWith('bitcoincash:') ? 'bitcoincash:' : '';
  const start = cleanAddress.substring(0, 4);
  const end = cleanAddress.substring(cleanAddress.length - 4);
  
  return `${prefix}${start}...${end}`;
}

export default function WalletButton() {
  const { isConnected, isLoading, address, error, connect, disconnect, clearError } = useWallet();

  const handleConnect = async () => {
    clearError();
    await connect();
  };

  const handleDisconnect = async () => {
    clearError();
    await disconnect();
  };

  const buttonStyle = {
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    whiteSpace: 'nowrap' as const,
    minHeight: '44px',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  };

  if (isLoading) {
    return (
      <button 
        style={{ ...buttonStyle, background: '#e0e0e0', color: '#666' }} 
        disabled
      >
        <span style={{
          width: '16px',
          height: '16px',
          border: '2px solid #999',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }}></span>
        Connecting...
      </button>
    );
  }

  if (isConnected && address) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span style={{
          fontFamily: "'Courier New', monospace",
          fontSize: '0.9rem',
          color: '#333',
          padding: '0.5rem 1rem',
          background: '#f5f5f5',
          borderRadius: '6px',
          border: '1px solid #e0e0e0'
        }} title={address}>
          {truncateAddress(address)}
        </span>
        <button 
          style={{ ...buttonStyle, background: '#f44336', color: 'white' }}
          onClick={handleDisconnect}
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.5rem 1rem',
          background: '#ffebee',
          border: '1px solid #ef5350',
          borderRadius: '6px',
          color: '#c62828',
          fontSize: '0.85rem',
          maxWidth: '300px'
        }}>
          <span>{error}</span>
          <button 
            style={{
              background: 'none',
              border: 'none',
              color: '#c62828',
              fontSize: '1.5rem',
              lineHeight: 1,
              cursor: 'pointer',
              padding: 0,
              width: '24px',
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '4px'
            }}
            onClick={clearError}
            aria-label="Close error"
          >
            ×
          </button>
        </div>
      )}
      <button 
        style={{ ...buttonStyle, background: '#0ac18e', color: 'white' }}
        onClick={handleConnect}
      >
        Connect Wallet
      </button>
    </div>
  );
}
