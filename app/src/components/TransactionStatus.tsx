'use client';

import React from 'react';
import { config } from '../lib/config';

export type TransactionStatusType = 'idle' | 'pending' | 'confirmed' | 'failed';

interface TransactionStatusProps {
  txHash: string | null;
  status: TransactionStatusType;
  error?: string | null;
}

export default function TransactionStatus({ txHash, status, error }: TransactionStatusProps) {
  if (status === 'idle' || !txHash) {
    return null;
  }

  const containerStyle = {
    padding: '1rem',
    borderRadius: '8px',
    marginTop: '1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    fontSize: '0.95rem',
  };

  const iconStyle = {
    width: '24px',
    height: '24px',
    flexShrink: 0,
  };

  const linkStyle = {
    color: 'inherit',
    textDecoration: 'underline',
    wordBreak: 'break-all' as const,
    fontFamily: "'Courier New', monospace",
    fontSize: '0.85rem',
  };

  if (status === 'pending') {
    return (
      <div style={{
        ...containerStyle,
        background: '#fff3e0',
        border: '1px solid #ffb74d',
        color: '#e65100',
      }}>
        <div style={iconStyle}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" opacity="0.25" />
            <path d="M12 2 A10 10 0 0 1 22 12" strokeLinecap="round">
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 12 12"
                to="360 12 12"
                dur="1s"
                repeatCount="indefinite"
              />
            </path>
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
            Transaction Pending...
          </div>
          <div style={{ fontSize: '0.85rem' }}>
            <a
              href={config.explorer.txUrl(txHash)}
              target="_blank"
              rel="noopener noreferrer"
              style={linkStyle}
            >
              {txHash}
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'confirmed') {
    return (
      <div style={{
        ...containerStyle,
        background: '#e8f5e9',
        border: '1px solid #66bb6a',
        color: '#2e7d32',
      }}>
        <div style={iconStyle}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
            Transaction Confirmed!
          </div>
          <div style={{ fontSize: '0.85rem' }}>
            <a
              href={config.explorer.txUrl(txHash)}
              target="_blank"
              rel="noopener noreferrer"
              style={linkStyle}
            >
              {txHash}
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div style={{
        ...containerStyle,
        background: '#ffebee',
        border: '1px solid #ef5350',
        color: '#c62828',
      }}>
        <div style={iconStyle}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M15 9l-6 6M9 9l6 6" strokeLinecap="round" />
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
            Transaction Failed
          </div>
          {error && (
            <div style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>
              {error}
            </div>
          )}
          {txHash && (
            <div style={{ fontSize: '0.85rem' }}>
              <a
                href={config.explorer.txUrl(txHash)}
                target="_blank"
                rel="noopener noreferrer"
                style={linkStyle}
              >
                {txHash}
              </a>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
