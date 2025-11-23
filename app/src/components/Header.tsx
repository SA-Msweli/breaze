'use client';

import React from 'react';
import WalletButton from './WalletButton';

export default function Header() {
  return (
    <header style={{
      background: '#fff',
      borderBottom: '1px solid #e0e0e0',
      padding: '1rem 0',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.25rem'
        }}>
          <h1 style={{
            fontSize: '1.5rem',
            fontWeight: 700,
            color: '#0ac18e',
            margin: 0
          }}>Breaze</h1>
          <span style={{
            fontSize: '0.75rem',
            color: '#666',
            fontWeight: 400,
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>Bitcoin Cash BNPL</span>
        </div>
        <WalletButton />
      </div>
    </header>
  );
}
