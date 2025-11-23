'use client';

import { useState } from 'react';
import AgreementLookup from '@/components/AgreementLookup';
import AgreementDetails from '@/components/AgreementDetails';
import PaymentButton from '@/components/PaymentButton';
import LateChargeForm from '@/components/LateChargeForm';
import ExtensionButton from '@/components/ExtensionButton';
import { AgreementData } from '@/types/agreement';
import { getAgreementDetails } from '@/lib/installmentContract';
import { getNetworkProvider } from '@/lib/config';
import styles from './page.module.css';

export default function AgreementPage() {
  const [agreementData, setAgreementData] = useState<AgreementData | null>(null);
  const [contractAddress, setContractAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLookup = async (address: string) => {
    setIsLoading(true);
    setError('');
    setAgreementData(null);
    setContractAddress(address);

    try {
      const provider = getNetworkProvider();
      const data = await getAgreementDetails(provider, address);

      if (data) {
        setAgreementData(data);
      } else {
        setError('Agreement not found at this address');
      }
    } catch (err) {
      console.error('Lookup error:', err);
      setError(err instanceof Error ? err.message : 'Failed to lookup agreement');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentSuccess = (txHash: string) => {
    console.log('Payment successful:', txHash);
    setTimeout(() => {
      if (contractAddress) {
        handleLookup(contractAddress);
      }
    }, 2000);
  };

  const handleLateChargeSuccess = (txHash: string) => {
    console.log('Late charge applied:', txHash);
    setTimeout(() => {
      if (contractAddress) {
        handleLookup(contractAddress);
      }
    }, 2000);
  };

  const handleExtensionSuccess = (txHash: string) => {
    console.log('Extension successful:', txHash);
    setTimeout(() => {
      if (contractAddress) {
        handleLookup(contractAddress);
      }
    }, 2000);
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.pageTitle}>Agreement Details</h1>

        <AgreementLookup onLookup={handleLookup} isLoading={isLoading} />

        {isLoading && (
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
            <p>Loading agreement details...</p>
          </div>
        )}

        {error && (
          <div className={styles.error}>
            <span className={styles.errorIcon}>⚠</span>
            {error}
          </div>
        )}

        {agreementData && (
          <>
            <AgreementDetails agreementData={agreementData} />

            <PaymentButton
              contractAddress={contractAddress}
              agreementData={agreementData}
              onSuccess={handlePaymentSuccess}
            />

            <LateChargeForm
              contractAddress={contractAddress}
              agreementData={agreementData}
              onSuccess={handleLateChargeSuccess}
            />

            <ExtensionButton
              contractAddress={contractAddress}
              agreementData={agreementData}
              onSuccess={handleExtensionSuccess}
            />
          </>
        )}
      </div>
    </div>
  );
}
