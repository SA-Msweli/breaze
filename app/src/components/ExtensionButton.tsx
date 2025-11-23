'use client';

import { useState } from 'react';
import { useWallet } from '@/context/WalletContext';
import { extendPeriod } from '@/lib/installmentContract';
import { getNetworkProvider } from '@/lib/config';
import { AgreementData } from '@/types/agreement';
import styles from './ExtensionButton.module.css';

interface ExtensionButtonProps {
  contractAddress: string;
  agreementData: AgreementData;
  onSuccess: (txHash: string) => void;
}

export default function ExtensionButton({ contractAddress, agreementData, onSuccess }: ExtensionButtonProps) {
  const { address, isConnected } = useWallet();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [txHash, setTxHash] = useState('');
  const [txStatus, setTxStatus] = useState<'idle' | 'pending' | 'confirmed' | 'failed'>('idle');

  const isAlreadyExtended = (agreementData.statusFlags & 0x02) !== 0;
  const isMerchant = address?.toLowerCase() === agreementData.merchantAddress.toLowerCase();
  const isCustomer = address?.toLowerCase() === agreementData.customerAddress.toLowerCase();
  const isParticipant = isMerchant || isCustomer;

  const handleExtend = async () => {
    if (!isConnected || !address) {
      setError('Please connect your wallet');
      return;
    }

    if (!isParticipant) {
      setError('Only the merchant or customer can request an extension');
      return;
    }

    if (isAlreadyExtended) {
      setError('This agreement has already been extended');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setTxStatus('pending');

    try {
      const provider = getNetworkProvider();
      
      const artifactResponse = await fetch('/contracts/dist/BreazeInstallmentPayment.json');
      const contractArtifact = await artifactResponse.json();

      const result = await extendPeriod(
        provider,
        contractAddress,
        agreementData,
        contractArtifact
      );

      if (result) {
        setTxHash(result.signedTransactionHash);
        setTxStatus('confirmed');
        onSuccess(result.signedTransactionHash);
      } else {
        setError('Transaction was cancelled or failed');
        setTxStatus('failed');
      }
    } catch (err) {
      console.error('Extension error:', err);
      setError(err instanceof Error ? err.message : 'Failed to extend period');
      setTxStatus('failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAlreadyExtended) {
    return (
      <div className={styles.container}>
        <div className={styles.alreadyExtended}>
          <span className={styles.icon}>✓</span>
          <p>This agreement has already been extended.</p>
        </div>
      </div>
    );
  }

  if (!isParticipant && isConnected) {
    return (
      <div className={styles.container}>
        <div className={styles.notParticipant}>
          <span className={styles.icon}>ℹ️</span>
          <p>Only the merchant or customer can request a period extension.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Request Period Extension</h3>
      
      <div className={styles.info}>
        <p className={styles.infoText}>
          Extending the payment period requires signatures from both the merchant and customer.
          This action will set the extended flag on the agreement.
        </p>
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
          <p className={styles.statusNote}>
            Both merchant and customer signatures are required. Please approve in your wallet.
          </p>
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
          <p>Period extension successful!</p>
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
        onClick={handleExtend}
        className={styles.extendButton}
        disabled={isSubmitting || !isConnected || isAlreadyExtended}
      >
        {isSubmitting ? 'Processing...' : 'Request Extension'}
      </button>
    </div>
  );
}
