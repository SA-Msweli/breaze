import { AgreementData } from '@/types/agreement';
import styles from './PaymentSchedule.module.css';

interface PaymentScheduleProps {
  agreementData: AgreementData;
}

function satoshisToBCH(satoshis: bigint): string {
  const bch = Number(satoshis) / 100000000;
  return bch.toFixed(8);
}

export default function PaymentSchedule({ agreementData }: PaymentScheduleProps) {
  const { 
    paymentsCompleted, 
    paymentsRemaining, 
    installmentAmount,
    completionPercentage,
    isComplete,
    isDelinquent
  } = agreementData;

  const totalPayments = paymentsCompleted + paymentsRemaining;

  // Generate payment items for visualization
  const paymentItems = [];
  for (let i = 0; i < totalPayments; i++) {
    const isCompleted = i < paymentsCompleted;
    const isCurrent = i === paymentsCompleted && !isComplete;
    
    paymentItems.push({
      number: i + 1,
      isCompleted,
      isCurrent,
      isOverdue: isCurrent && isDelinquent,
    });
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Payment Schedule</h3>
        <div className={styles.summary}>
          <span className={styles.summaryText}>
            {paymentsCompleted} of {totalPayments} payments completed
          </span>
          <span className={styles.percentage}>
            {completionPercentage.toFixed(1)}%
          </span>
        </div>
      </div>

      <div className={styles.progressBar}>
        <div
          className={styles.progressFill}
          style={{ width: `${completionPercentage}%` }}
        />
      </div>

      <div className={styles.paymentList}>
        {paymentItems.map((payment) => (
          <div
            key={payment.number}
            className={`${styles.paymentItem} ${
              payment.isCompleted
                ? styles.completed
                : payment.isOverdue
                ? styles.overdue
                : styles.pending
            }`}
          >
            <div className={styles.paymentNumber}>#{payment.number}</div>
            <div className={styles.paymentAmount}>
              {satoshisToBCH(installmentAmount)} BCH
            </div>
            <div className={styles.paymentStatus}>
              {payment.isCompleted && (
                <span className={styles.statusIcon}>✓</span>
              )}
              {payment.isOverdue && (
                <span className={styles.statusIcon}>⚠</span>
              )}
              {!payment.isCompleted && !payment.isOverdue && (
                <span className={styles.statusIcon}>○</span>
              )}
              <span className={styles.statusText}>
                {payment.isCompleted
                  ? 'Completed'
                  : payment.isOverdue
                  ? 'Overdue'
                  : 'Pending'}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.footer}>
        <div className={styles.footerItem}>
          <span className={styles.footerLabel}>Installment Amount:</span>
          <span className={styles.footerValue}>
            {satoshisToBCH(installmentAmount)} BCH
          </span>
        </div>
        <div className={styles.footerItem}>
          <span className={styles.footerLabel}>Payments Remaining:</span>
          <span className={styles.footerValue}>{paymentsRemaining}</span>
        </div>
      </div>
    </div>
  );
}
