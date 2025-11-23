'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useWallet } from '../../context/WalletContext';
import styles from './page.module.css';

export default function ApproveAgreementPage() {
  const searchParams = useSearchParams();
  const { isConnected, address, connect } = useWallet();
  const [agreementData, setAgreementData] = useState<any>(null);
  const [isApproving, setIsApproving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // Parse agreement data from URL
    const merchant = searchParams.get('merchant');
    const installment = searchParams.get('installment');
    const total = searchParams.get('total');

    if (merchant && installment && total) {
      setAgreementData({
        merchantAddress: merchant,
        installmentAmount: installment,
        totalDebt: total
      });
    }
  }, [searchParams]);

  const handleApprove = async () => {
    if (!isConnected || !address) {
      await connect();
      return;
    }

    setIsApproving(true);
    setError(null);

    try {
      const { createAgreement } = await import('../../lib/installmentContract');
      const { getNetworkProvider } = await import('../../lib/config');
      
      const provider = getNetworkProvider();
      const installmentSats = BigInt(Math.floor(parseFloat(agreementData.installmentAmount) * 100000000));
      const totalDebtSats = BigInt(Math.floor(parseFloat(agreementData.totalDebt) * 100000000));

      // Create agreement with customer as the signer
      const result = await createAgreement(
        provider,
        address, // Customer signs
        agreementData.merchantAddress,
        address, // Customer address
        installmentSats,
        totalDebtSats
      );

      if (result) {
        // Redirect to agreement details page
        if (typeof window !== 'undefined') {
          window.location.href = `/agreement?tx=${result.signedTransactionHash}`;
        }
      } else {
        throw new Error('Transaction was cancelled or failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve agreement');
    } finally {
      setIsApproving(false);
    }
  };

  if (!agreementData) {
    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.title}>Invalid Agreement Link</h1>
          <p className={styles.description}>
            This link is invalid or expired. Please request a new link from the merchant.
          </p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <div className={styles.successCard}>
            <div className={styles.successIcon}>✓</div>
            <h2 className={styles.successTitle}>Agreement Approved!</h2>
            <p className={styles.successMessage}>
              You have successfully approved the BNPL agreement. Redirecting to agreement details...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>Approve BNPL Agreement</h1>
        <p className={styles.description}>
          Review the agreement details below and connect your wallet to approve.
        </p>

        <div className={styles.agreementCard}>
          <h2 className={styles.cardTitle}>Agreement Details</h2>
          
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Merchant Address:</span>
            <span className={styles.detailValue}>{agreementData.merchantAddress}</span>
          </div>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Installment Amount:</span>
            <span className={styles.detailValue}>{agreementData.installmentAmount} BCH</span>
          </div>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Total Debt:</span>
            <span className={styles.detailValue}>{agreementData.totalDebt} BCH</span>
          </div>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Number of Payments:</span>
            <span className={styles.detailValue}>
              {Math.ceil(parseFloat(agreementData.totalDebt) / parseFloat(agreementData.installmentAmount))}
            </span>
          </div>

          {isConnected && address && (
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Your Address:</span>
              <span className={styles.detailValue}>{address}</span>
            </div>
          )}
        </div>

        {error && (
          <div className={styles.errorMessage}>
            {error}
          </div>
        )}

        <div className={styles.actions}>
          {!isConnected ? (
            <button onClick={connect} className={styles.connectButton}>
              Connect Wallet to Approve
            </button>
          ) : (
            <button 
              onClick={handleApprove} 
              className={styles.approveButton}
              disabled={isApproving}
            >
              {isApproving ? 'Approving...' : 'Approve Agreement'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
