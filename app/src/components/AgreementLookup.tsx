'use client';

import { useState } from 'react';
import styles from './AgreementLookup.module.css';

interface AgreementLookupProps {
  onLookup: (address: string) => void;
  isLoading?: boolean;
}

export default function AgreementLookup({ onLookup, isLoading = false }: AgreementLookupProps) {
  const [contractAddress, setContractAddress] = useState('');
  const [error, setError] = useState('');

  const validateAddress = (address: string): boolean => {
    if (!address.trim()) {
      setError('Contract address is required');
      return false;
    }

    const addressPattern = /^(bitcoincash:)?[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{42,}$/i;
    if (!addressPattern.test(address)) {
      setError('Invalid Bitcoin Cash address format');
      return false;
    }

    setError('');
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateAddress(contractAddress)) {
      onLookup(contractAddress.trim());
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setContractAddress(e.target.value);
    if (error) {
      setError('');
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Lookup Agreement</h2>
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.inputGroup}>
          <label htmlFor="contractAddress" className={styles.label}>
            Contract UTXO Address
          </label>
          <input
            id="contractAddress"
            type="text"
            value={contractAddress}
            onChange={handleInputChange}
            placeholder="bitcoincash:qz..."
            className={`${styles.input} ${error ? styles.inputError : ''}`}
            disabled={isLoading}
          />
          {error && <span className={styles.errorMessage}>{error}</span>}
        </div>
        
        <button
          type="submit"
          className={styles.button}
          disabled={isLoading || !contractAddress.trim()}
        >
          {isLoading ? 'Looking up...' : 'Lookup Agreement'}
        </button>
      </form>
    </div>
  );
}
