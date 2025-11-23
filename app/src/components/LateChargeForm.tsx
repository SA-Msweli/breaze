'use client';

import { useState } from 'react';
import { useWallet } from '@/context/WalletContext';
import { applyLateCharge } from '@/lib/installmentContract';
import { getNetworkProvider } from '@/lib/config';
import { AgreementData } from '@/types/agreement';
import styles from './LateChargeForm.module.css';

interface LateChargeFormProps {
  contractAddress: string;
  agreementData: AgreementData;
  onSuccess: (txHash: string) => void;
}

export default function LateChargeForm({ contractAddress, agreementData, onSuccess }: LateChargeFormProps) {
  const { address, isConnected } = useWallet();
  const [chargeAmount, setChargeAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [txHash, setTxHash] = useState('');
  const [txStatus, setTxStatus] = useState<'idle' | 'pending' | 'confirmed' | 'failed'>('idle');

  const isMerchant = address?.toLowerCase() === agreementData.merchantAddress.toLowerCase();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected || !address) {
      setError('Please connect your wallet');
      return;
    }

    if (!isMerchant) {
      setError('Only the merchant can apply late charges');
      return;
    }

    const amount = parseFloat(chargeAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid charge amount');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setTxStatus('pending');

    try {
      const provider = getNetworkProvider();
      const chargeAmountSats = BigInt(Math.floor(amount * 100000000));

      const artifactResponse = await fetch('/contracts/dist/BreazeInstallmentPayment.json');
      const contractArtifact = await artifactResponse.json();

      const result = await applyLateCharge(
        provider,
        contractAddress,
        chargeAmountSats,
        agreementData,
        contractArtifact
      );

      if (result) {
        setTxHash(result.signedTransactionHash);
        setTxStatus('confirmed');
        setChargeAmount('');
        onSuccess(result.signedTransactionHash);
      } else {
        setError('Transaction was cancelled or failed');
        setTxStatus('failed');
      }
    } catch (err) {
      console.error('Late charge error:', err);
      setError(err instanceof Error ? err.message : 'Failed to apply late charge');
      setTxStatus('failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isMerchant && isConnected) {
    return (
      <div className={styles.container}>
        <div className={styles.notMerchant}>
          <span className={styles.icon}>ℹ️</span>
          <p>Only the merchant can apply late charges to this agreement.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Apply Late Charge</h3>
      
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.inputGroup}>
          <label htmlFor="chargeAmount" className={styles.label}>
            Charge Amount (BCH)
          </label>
          <input
            id="chargeAmount"
            type="text"
            inputMode="decimal"
            pattern="[0-9]*\.?[0-9]*"
            value={chargeAmount}
            onChange={(e) => setChargeAmount(e.target.value)}
            placeholder="0.001"
            className={styles.input}
            disabled={isSubmitting || !isConnected}
          />
        </div>

        {error && (
          <div className={styles.error}>
            <span className={styles.errorIcon}>⚠</span>
            {error}
          </div>
        )}

        {txStatus === 'pending' && (
          <div className={styles.status}>
            <div className={styles.spinner}></div>
            <p>Transaction pending...</p>
            {txHash && (
              <a
                href={`https://chipnet.imaginary.cash/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.txLink}
              >
                View transaction
              </a>
            )}
          </div>
        )}

        {txStatus === 'confirmed' && (
          <div className={styles.success}>
            <span className={styles.successIcon}>✓</span>
            <p>Late charge applied successfully!</p>
            {txHash && (
              <a
                href={`https://chipnet.imaginary.cash/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.txLink}
              >
                View transaction
              </a>
            )}
          </div>
        )}

        <button
          type="submit"
          className={styles.submitButton}
          disabled={isSubmitting || !isConnected || !chargeAmount}
        >
          {isSubmitting ? 'Processing...' : 'Apply Late Charge'}
        </button>
      </form>
    </div>
  );
}
