'use client';

import React from 'react';
import Link from 'next/link';
import { useWallet } from '@/context/WalletContext';

export default function Home() {
  const { isConnected } = useWallet();

  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 'calc(100vh - 200px)',
    gap: '3rem',
  };

  const heroStyle: React.CSSProperties = {
    textAlign: 'center',
    maxWidth: '800px',
    padding: '0 1rem',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: 'clamp(2rem, 5vw, 3.5rem)',
    fontWeight: 700,
    color: '#0ac18e',
    marginBottom: '1rem',
    lineHeight: 1.2,
  };

  const subtitleStyle: React.CSSProperties = {
    fontSize: 'clamp(1rem, 2.5vw, 1.5rem)',
    color: '#666',
    marginBottom: '1.5rem',
    lineHeight: 1.5,
  };

  const descriptionStyle: React.CSSProperties = {
    fontSize: 'clamp(0.95rem, 2vw, 1.1rem)',
    color: '#555',
    lineHeight: 1.7,
    marginBottom: '2rem',
  };

  const navigationStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    width: '100%',
    maxWidth: '600px',
    padding: '0 1rem',
  };

  const cardStyle: React.CSSProperties = {
    background: 'white',
    borderRadius: '12px',
    padding: '2rem',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    border: '2px solid transparent',
    textDecoration: 'none',
    color: 'inherit',
    display: 'block',
  };

  const cardTitleStyle: React.CSSProperties = {
    fontSize: '1.5rem',
    fontWeight: 600,
    color: '#333',
    marginBottom: '0.75rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  };

  const cardDescriptionStyle: React.CSSProperties = {
    fontSize: '1rem',
    color: '#666',
    lineHeight: 1.6,
  };

  const iconStyle: React.CSSProperties = {
    fontSize: '1.75rem',
  };

  const statusStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    background: isConnected ? '#e8f5e9' : '#fff3e0',
    border: `1px solid ${isConnected ? '#4caf50' : '#ff9800'}`,
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: 500,
    color: isConnected ? '#2e7d32' : '#e65100',
    marginTop: '1rem',
  };

  const statusDotStyle: React.CSSProperties = {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: isConnected ? '#4caf50' : '#ff9800',
  };

  return (
    <div style={containerStyle}>
      <div style={heroStyle}>
        <h1 style={titleStyle}>Welcome to Breaze</h1>
        <p style={subtitleStyle}>Bitcoin Cash Buy-Now-Pay-Later Platform</p>
        <p style={descriptionStyle}>
          Create and manage installment payment agreements on Bitcoin Cash. 
          Merchants can offer flexible payment options, and customers can pay over time 
          with transparent, on-chain agreements powered by smart contracts.
        </p>
        <div style={statusStyle}>
          <span style={statusDotStyle}></span>
          {isConnected ? 'Wallet Connected' : 'Connect your wallet to get started'}
        </div>
      </div>

      <nav style={navigationStyle}>
        <Link 
          href="/create" 
          style={cardStyle}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.12)';
            e.currentTarget.style.borderColor = '#0ac18e';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08)';
            e.currentTarget.style.borderColor = 'transparent';
          }}
        >
          <h2 style={cardTitleStyle}>
            <span style={iconStyle}>📝</span>
            Create Agreement
          </h2>
          <p style={cardDescriptionStyle}>
            Set up a new Buy-Now-Pay-Later agreement between merchant and customer. 
            Define installment amounts, payment schedules, and terms.
          </p>
        </Link>

        <Link 
          href="/agreement" 
          style={cardStyle}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.12)';
            e.currentTarget.style.borderColor = '#0ac18e';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08)';
            e.currentTarget.style.borderColor = 'transparent';
          }}
        >
          <h2 style={cardTitleStyle}>
            <span style={iconStyle}>🔍</span>
            Lookup Agreement
          </h2>
          <p style={cardDescriptionStyle}>
            View existing agreement details, check payment status, process installments, 
            and manage your BNPL contracts.
          </p>
        </Link>
      </nav>
    </div>
  );
}
