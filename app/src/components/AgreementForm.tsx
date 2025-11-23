'use client';

import React, { useState, FormEvent } from 'react';
import { useWallet } from '../context/WalletContext';
import { createAgreement } from '../lib/installmentContract';
import { getNetworkProvider } from '../lib/config';
import styles from './AgreementForm.module.css';

interface AgreementFormProps {
  onSuccess: (txHash: string) => void;
  onError: (error: string) => void;
  onGenerateLink?: (merchant: string, customer: string, installment: string, total: string) => void;
}

export default function AgreementForm({ onSuccess, onError, onGenerateLink }: AgreementFormProps) {
  const { isConnected, address } = useWallet();
  const [merchantAddress, setMerchantAddress] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [installmentAmount, setInstallmentAmount] = useState('');
  const [totalDebt, setTotalDebt] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Auto-populate merchant address from connected wallet
  React.useEffect(() => {
    if (isConnected && address && !merchantAddress) {
      setMerchantAddress(address);
    }
  }, [isConnected, address, merchantAddress]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!merchantAddress) {
      newErrors.merchantAddress = 'Merchant address is required';
    }

    // Customer address is optional - will be filled when they approve

    const installmentSats = parseFloat(installmentAmount);
    if (!installmentAmount || isNaN(installmentSats) || installmentSats <= 0) {
      newErrors.installmentAmount = 'Installment amount must be greater than 0';
    }

    const totalDebtSats = parseFloat(totalDebt);
    if (!totalDebt || isNaN(totalDebtSats) || totalDebtSats <= 0) {
      newErrors.totalDebt = 'Total debt must be greater than 0';
    }

    if (installmentSats > 0 && totalDebtSats > 0) {
      if (totalDebtSats < installmentSats) {
        newErrors.totalDebt = 'Total debt must be greater than or equal to installment amount';
      } else if (totalDebtSats % installmentSats !== 0) {
        newErrors.totalDebt = 'Total debt must be divisible by installment amount';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!isConnected || !address) {
      onError('Please connect your wallet first');
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const provider = getNetworkProvider();
      const installmentSats = BigInt(Math.floor(parseFloat(installmentAmount) * 100000000));
      const totalDebtSats = BigInt(Math.floor(parseFloat(totalDebt) * 100000000));

      const result = await createAgreement(
        provider,
        address,
        merchantAddress,
        customerAddress,
        installmentSats,
        totalDebtSats
      );

      if (result) {
        onSuccess(result.signedTransactionHash);
        setMerchantAddress('');
        setCustomerAddress('');
        setInstallmentAmount('');
        setTotalDebt('');
      } else {
        onError('Transaction was cancelled or failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create agreement';
      onError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }

    switch (field) {
      case 'merchantAddress':
        setMerchantAddress(value);
        break;
      case 'customerAddress':
        setCustomerAddress(value);
        break;
      case 'installmentAmount':
        setInstallmentAmount(value);
        break;
      case 'totalDebt':
        setTotalDebt(value);
        break;
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.formGroup}>
        <label htmlFor="merchantAddress" className={styles.label}>
          Merchant Address
        </label>
        <input
          id="merchantAddress"
          type="text"
          value={merchantAddress}
          onChange={(e) => handleInputChange('merchantAddress', e.target.value)}
          placeholder="bitcoincash:qz..."
          className={`${styles.input} ${errors.merchantAddress ? styles.inputError : ''}`}
          disabled={isSubmitting}
        />
        {errors.merchantAddress && (
          <span className={styles.error}>{errors.merchantAddress}</span>
        )}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="customerAddress" className={styles.label}>
          Customer Address <span className={styles.optional}>(Optional - customer will provide when approving)</span>
        </label>
        <input
          id="customerAddress"
          type="text"
          value={customerAddress}
          onChange={(e) => handleInputChange('customerAddress', e.target.value)}
          placeholder="Leave empty to generate approval link"
          className={`${styles.input} ${errors.customerAddress ? styles.inputError : ''}`}
          disabled={isSubmitting}
        />
        {errors.customerAddress && (
          <span className={styles.error}>{errors.customerAddress}</span>
        )}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="installmentAmount" className={styles.label}>
          Installment Amount (BCH)
        </label>
        <input
          id="installmentAmount"
          type="text"
          inputMode="decimal"
          pattern="[0-9]*\.?[0-9]*"
          value={installmentAmount}
          onChange={(e) => handleInputChange('installmentAmount', e.target.value)}
          placeholder="0.001"
          className={`${styles.input} ${errors.installmentAmount ? styles.inputError : ''}`}
          disabled={isSubmitting}
        />
        {errors.installmentAmount && (
          <span className={styles.error}>{errors.installmentAmount}</span>
        )}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="totalDebt" className={styles.label}>
          Total Debt (BCH)
        </label>
        <input
          id="totalDebt"
          type="text"
          inputMode="decimal"
          pattern="[0-9]*\.?[0-9]*"
          value={totalDebt}
          onChange={(e) => handleInputChange('totalDebt', e.target.value)}
          placeholder="0.01"
          className={`${styles.input} ${errors.totalDebt ? styles.inputError : ''}`}
          disabled={isSubmitting}
        />
        {errors.totalDebt && (
          <span className={styles.error}>{errors.totalDebt}</span>
        )}
      </div>

      <div className={styles.buttonGroup}>
        {onGenerateLink && (
          <button
            type="button"
            onClick={() => {
              if (validateForm()) {
                onGenerateLink(merchantAddress, customerAddress, installmentAmount, totalDebt);
              }
            }}
            className={styles.generateLinkButton}
            disabled={!isConnected}
          >
            Generate Customer Approval Link
          </button>
        )}
        
        <button
          type="submit"
          className={styles.submitButton}
          disabled={!isConnected || isSubmitting}
        >
          {isSubmitting ? 'Creating Agreement...' : 'Create Agreement (Merchant Only)'}
        </button>
      </div>

      {!isConnected && (
        <p className={styles.warning}>Please connect your wallet to create an agreement</p>
      )}
    </form>
  );
}
