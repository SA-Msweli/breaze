'use client';

import { useState } from 'react';
import { AgreementData } from '@/types/agreement';
import { useWallet } from '@/context/WalletContext';
import { processPayment } from '@/lib/installmentContract';
import { getNetworkProvider } from '@/lib/config';
import styles from './PaymentButton.module.css';

interface PaymentButtonProps {
  contractAddress: string;
  agreementData: AgreementData;
  onSuccess: (txHash: string) => void;
}

export default function PaymentButton({
  contractAddress,
  agreementData,
  onSuccess,
}: PaymentButtonProps) {
  const { isConnected, address } = useWallet();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [txHash, setTxHash] = useState('');

  const isComplete = agreementData.isComplete;
  const insufficientDebt = agreementData.remainingDebt < agreementData.installmentAmount;
  const isDisabled = !isConnected || isComplete || insufficientDebt || isProcessing;

  const getDisabledReason = (): string => {
    if (!isConnected) return 'Connect wallet to process payment';
    if (isComplete) return 'Agreement is already complete';
    if (insufficientDebt) return 'Remaining debt is less than installment amount';
    return '';
  };

  const handleProcessPayment = async () => {
    if (!address) {
      setError('Wallet not connected');
      return;
    }

    setIsProcessing(true);
    setError('');
    setTxHash('');

    try {
      const provider = getNetworkProvider();
      
      // Load contract artifact
      const artifactResponse = await fetch('/contracts/dist/BreazeInstallmentPayment.json');
      const contractArtifact = await artifactResponse.json();
      
      // For now, we'll use the contract address as the state UTXO address
      // In a real implementation, this would be tracked separately
      const stateUtxoAddress = contractAddress;
      
      const result = await processPayment(
        provider,
        address,
        contractAddress,
        stateUtxoAddress,
        agreementData,
        contractArtifact
      );

      if (result) {
        setTxHash(result.signedTransactionHash);
        onSuccess(result.signedTransactionHash);
      } else {
        setError('Transaction was cancelled or failed');
      }
    } catch (err) {
      console.error('Payment processing error:', err);
      setError(err instanceof Error ? err.message : 'Failed to process payment');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className={styles.container}>
      <button
        onClick={handleProcessPayment}
        disabled={isDisabled}
        className={styles.button}
        title={getDisabledReason()}
      >
        {isProcessing ? 'Processing Payment...' : 'Process Payment'}
      </button>

      {!isConnected && (
        <p className={styles.hint}>Connect your wallet to process payments</p>
      )}

      {isComplete && (
        <p className={styles.hint}>This agreement has been completed</p>
      )}

      {insufficientDebt && !isComplete && (
        <p className={styles.hint}>
          Remaining debt ({agreementData.remainingDebt.toString()} sats) is less than
          installment amount ({agreementData.installmentAmount.toString()} sats)
        </p>
      )}

      {error && (
        <div className={styles.error}>
          <span className={styles.errorIcon}>⚠</span>
          {error}
        </div>
      )}

      {txHash && (
        <div className={styles.success}>
          <span className={styles.successIcon}>✓</span>
          Payment processed successfully!
          <a
            href={`https://chipnet.imaginary.cash/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
          >
            View transaction
          </a>
        </div>
      )}
    </div>
  );
}
