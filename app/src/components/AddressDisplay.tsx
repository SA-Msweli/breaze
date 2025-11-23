'use client';

import React, { useState } from 'react';

interface AddressDisplayProps {
  address: string;
  showCopy?: boolean;
  truncateLength?: number;
}

function truncateAddress(address: string, length: number = 8): string {
  if (!address) return '';
  
  const cleanAddress = address.replace('bitcoincash:', '');
  
  if (cleanAddress.length <= length * 2) {
    return address;
  }
  
  const prefix = address.startsWith('bitcoincash:') ? 'bitcoincash:' : '';
  const start = cleanAddress.substring(0, length);
  const end = cleanAddress.substring(cleanAddress.length - length);
  
  return `${prefix}${start}...${end}`;
}

export default function AddressDisplay({ 
  address, 
  showCopy = true,
  truncateLength = 8 
}: AddressDisplayProps) {
  const [showFull, setShowFull] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy address:', err);
    }
  };

  const displayAddress = showFull ? address : truncateAddress(address, truncateLength);

  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 0.75rem',
      background: '#f5f5f5',
      border: '1px solid #e0e0e0',
      borderRadius: '6px',
      fontFamily: "'Courier New', monospace",
      fontSize: '0.9rem',
      color: '#333',
    }}>
      <span
        style={{
          cursor: showCopy ? 'pointer' : 'default',
          transition: 'color 0.2s',
        }}
        onClick={() => setShowFull(!showFull)}
        onMouseEnter={() => setShowFull(true)}
        onMouseLeave={() => setShowFull(false)}
        title={address}
      >
        {displayAddress}
      </span>
      
      {showCopy && (
        <button
          onClick={handleCopy}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '0.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: copied ? '#0ac18e' : '#666',
            transition: 'color 0.2s',
            minWidth: '20px',
            minHeight: '20px',
          }}
          title={copied ? 'Copied!' : 'Copy address'}
          aria-label={copied ? 'Copied!' : 'Copy address'}
        >
          {copied ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}
