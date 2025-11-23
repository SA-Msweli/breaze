export interface AgreementData {
  merchantAddress: string;
  customerAddress: string;
  installmentAmount: bigint;
  remainingDebt: bigint;
  statusFlags: number;
  isComplete: boolean;
  isExtended: boolean;
  isDelinquent: boolean;
  paymentsCompleted: number;
  paymentsRemaining: number;
  completionPercentage: number;
}
