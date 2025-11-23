'use client';

import React, { useState } from 'react';
import AgreementForm from '../../components/AgreementForm';
import { config } from '../../lib/config';
import styles from './page.module.css';

export default function CreateAgreementPage() {
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'pending' | 'confirmed' | 'failed'>('idle');
  const [approvalLink, setApprovalLink] = useState<string | null>(null);

  const handleSuccess = (transactionHash: string) => {
    setTxHash(transactionHash);
    setStatus('confirmed');
    setError(null);
  };

  const handleGenerateLink = (merchant: string, customer: string, installment: string, total: string) => {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const params = new URLSearchParams({
      merchant,
      installment,
      total
    });
    if (customer) {
      params.append('customer', customer);
    }
    const link = `${baseUrl}/approve?${params.toString()}`;
    setApprovalLink(link);
    setStatus('pending');
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setStatus('failed');
    setTxHash(null);
  };

  const handleReset = () => {
    setTxHash(null);
    setError(null);
    setStatus('idle');
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>Create BNPL Agreement</h1>
        <p className={styles.description}>
          Create a new Buy-Now-Pay-Later agreement on Bitcoin Cash. Both merchant and customer
          will need to sign the transaction to create the agreement.
        </p>

        {status === 'idle' && (
          <AgreementForm onSuccess={handleSuccess} onError={handleError} onGenerateLink={handleGenerateLink} />
        )}

        {status === 'pending' && approvalLink && (
          <div className={styles.pendingCard}>
            <h2 className={styles.pendingTitle}>Customer Approval Required</h2>
            <p className={styles.pendingMessage}>
              Share this link or QR code with the customer to complete the agreement:
            </p>

            <div className={styles.qrSection}>
              <div className={styles.qrPlaceholder}>
                <p>QR Code</p>
                <p className={styles.qrNote}>(Scan with wallet app)</p>
              </div>
            </div>

            <div className={styles.linkSection}>
              <h3 className={styles.linkTitle}>Or share this link:</h3>
              <div className={styles.linkBox}>
                <code>{approvalLink}</code>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(approvalLink);
                    alert('Link copied!');
                  }}
                  className={styles.copyLinkButton}
                >
                  Copy
                </button>
              </div>
            </div>

            <div className={styles.pendingActions}>
              <button 
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.location.href = '/agreement';
                  }
                }}
                className={styles.viewAgreementButton}
              >
                View Agreements
              </button>
              <button onClick={handleReset} className={styles.cancelButton}>
                Cancel & Start Over
              </button>
            </div>
          </div>
        )}

        {status === 'confirmed' && txHash && (
          <div className={styles.successCard}>
            <div className={styles.successIcon}>✓</div>
            <h2 className={styles.successTitle}>Agreement Created Successfully!</h2>
            <p className={styles.successMessage}>
              Your BNPL agreement has been created and broadcast to the Bitcoin Cash network.
            </p>
            
            <div className={styles.txDetails}>
              <h3 className={styles.txLabel}>Transaction Hash:</h3>
              <div className={styles.txHash}>
                <code>{txHash}</code>
              </div>
              <a
                href={config.explorer.txUrl(txHash)}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.explorerLink}
              >
                View on Explorer →
              </a>
            </div>

            <div className={styles.shareSection}>
              <h3 className={styles.shareTitle}>Share with Customer</h3>
              <p className={styles.shareDescription}>
                Send this link to the customer so they can view the agreement and make payments:
              </p>
              <div className={styles.shareLink}>
                <code>{typeof window !== 'undefined' ? `${window.location.origin}/agreement?tx=${txHash}` : ''}</code>
                <button
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      navigator.clipboard.writeText(`${window.location.origin}/agreement?tx=${txHash}`);
                      alert('Link copied to clipboard!');
                    }
                  }}
                  className={styles.copyButton}
                >
                  Copy Link
                </button>
              </div>
            </div>

            <div className={styles.nextSteps}>
              <h3 className={styles.nextStepsTitle}>Next Steps:</h3>
              <ol className={styles.stepsList}>
                <li>Wait for the transaction to be confirmed on the blockchain</li>
                <li>Share the link above with your customer</li>
                <li>Customer can view agreement details and process payments</li>
              </ol>
            </div>

            <button onClick={handleReset} className={styles.createAnotherButton}>
              Create Another Agreement
            </button>
          </div>
        )}

        {status === 'failed' && error && (
          <div className={styles.errorCard}>
            <div className={styles.errorIcon}>✕</div>
            <h2 className={styles.errorTitle}>Transaction Failed</h2>
            <p className={styles.errorMessage}>{error}</p>
            <button onClick={handleReset} className={styles.retryButton}>
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
