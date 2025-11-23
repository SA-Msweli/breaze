import { AgreementData } from '@/types/agreement';
import StatusBadge from './StatusBadge';
import PaymentSchedule from './PaymentSchedule';
import styles from './AgreementDetails.module.css';

interface AgreementDetailsProps {
  agreementData: AgreementData;
}

function satoshisToBCH(satoshis: bigint): string {
  const bch = Number(satoshis) / 100000000;
  return bch.toFixed(8);
}

function truncateAddress(address: string): string {
  if (address.length <= 20) return address;
  return `${address.substring(0, 15)}...${address.substring(address.length - 10)}`;
}

export default function AgreementDetails({ agreementData }: AgreementDetailsProps) {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Agreement Details</h2>
        <StatusBadge statusFlags={agreementData.statusFlags} />
      </div>

      <div className={styles.grid}>
        <div className={styles.field}>
          <label className={styles.label}>Merchant Address</label>
          <div className={styles.value} title={agreementData.merchantAddress}>
            {truncateAddress(agreementData.merchantAddress)}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Customer Address</label>
          <div className={styles.value} title={agreementData.customerAddress}>
            {truncateAddress(agreementData.customerAddress)}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Installment Amount</label>
          <div className={styles.value}>
            {satoshisToBCH(agreementData.installmentAmount)} BCH
            <span className={styles.satoshis}>
              ({agreementData.installmentAmount.toString()} sats)
            </span>
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Remaining Debt</label>
          <div className={styles.value}>
            {satoshisToBCH(agreementData.remainingDebt)} BCH
            <span className={styles.satoshis}>
              ({agreementData.remainingDebt.toString()} sats)
            </span>
          </div>
        </div>
      </div>

      <div className={styles.progressSection}>
        <h3 className={styles.progressTitle}>Payment Progress</h3>
        
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${agreementData.completionPercentage}%` }}
          />
        </div>

        <div className={styles.progressStats}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Completed</span>
            <span className={styles.statValue}>{agreementData.paymentsCompleted}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Remaining</span>
            <span className={styles.statValue}>{agreementData.paymentsRemaining}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Progress</span>
            <span className={styles.statValue}>
              {agreementData.completionPercentage.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      <PaymentSchedule agreementData={agreementData} />
    </div>
  );
}
