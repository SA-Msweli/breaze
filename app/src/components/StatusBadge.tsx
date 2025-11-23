import styles from './StatusBadge.module.css';

interface StatusBadgeProps {
  statusFlags: number;
}

export default function StatusBadge({ statusFlags }: StatusBadgeProps) {
  const isComplete = (statusFlags & 0x01) !== 0;
  const isExtended = (statusFlags & 0x02) !== 0;
  const isDelinquent = (statusFlags & 0x04) !== 0;

  const badges = [];

  if (isComplete) {
    badges.push(
      <span key="complete" className={`${styles.badge} ${styles.complete}`}>
        ✓ Complete
      </span>
    );
  }

  if (isExtended) {
    badges.push(
      <span key="extended" className={`${styles.badge} ${styles.extended}`}>
        ⏱ Extended
      </span>
    );
  }

  if (isDelinquent) {
    badges.push(
      <span key="delinquent" className={`${styles.badge} ${styles.delinquent}`}>
        ⚠ Delinquent
      </span>
    );
  }

  if (badges.length === 0) {
    badges.push(
      <span key="active" className={`${styles.badge} ${styles.active}`}>
        Active
      </span>
    );
  }

  return <div className={styles.container}>{badges}</div>;
}
