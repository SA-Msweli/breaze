'use client';

import React from 'react';
import { getErrorMessage, isWalletError, isValidationError, isTransactionError, isNetworkError } from '../lib/errors';

interface ErrorMessageProps {
  error: unknown;
  onDismiss?: () => void;
  showRetry?: boolean;
  onRetry?: () => void;
}

export default function ErrorMessage({ error, onDismiss, showRetry = false, onRetry }: ErrorMessageProps) {
  if (!error) return null;

  const message = getErrorMessage(error);
  
  let backgroundColor = '#ffebee';
  let borderColor = '#ef5350';
  let textColor = '#c62828';
  let icon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" strokeLinecap="round" />
    </svg>
  );

  if (isWalletError(error)) {
    backgroundColor = '#fff3e0';
    borderColor = '#ffb74d';
    textColor = '#e65100';
    icon = (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    );
  } else if (isValidationError(error)) {
    backgroundColor = '#fff3e0';
    borderColor = '#ffb74d';
    textColor = '#e65100';
    icon = (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <path d="M12 9v4M12 17h.01" strokeLinecap="round" />
      </svg>
    );
  } else if (isNetworkError(error)) {
    backgroundColor = '#e3f2fd';
    borderColor = '#42a5f5';
    textColor = '#1565c0';
    icon = (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
        <path d="M12 5v2M12 17v2M5 12H3M21 12h-2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: '0.75rem',
      padding: '1rem',
      background: backgroundColor,
      border: `1px solid ${borderColor}`,
      borderRadius: '8px',
      color: textColor,
      fontSize: '0.95rem',
      marginTop: '1rem',
    }}>
      <div style={{ flexShrink: 0, marginTop: '0.1rem' }}>
        {icon}
      </div>
      
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 500 }}>
          {message}
        </div>
        
        {showRetry && onRetry && (
          <button
            onClick={onRetry}
            style={{
              marginTop: '0.75rem',
              padding: '0.5rem 1rem',
              background: textColor,
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'opacity 0.2s',
            }}
          >
            Try Again
          </button>
        )}
      </div>
      
      {onDismiss && (
        <button
          onClick={onDismiss}
          style={{
            background: 'none',
            border: 'none',
            color: textColor,
            fontSize: '1.5rem',
            lineHeight: 1,
            cursor: 'pointer',
            padding: 0,
            width: '24px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '4px',
            flexShrink: 0,
          }}
          aria-label="Dismiss error"
        >
          ×
        </button>
      )}
    </div>
  );
}
