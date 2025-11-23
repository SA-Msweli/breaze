export interface NFTCommitment {
  merchantHash: string;
  customerHash: string;
  installmentAmount: bigint;
  remainingDebt: bigint;
  statusFlags: number;
  paymentHistory: string;
}

export enum StatusFlags {
  COMPLETE = 0x01,
  EXTENDED = 0x02,
  DELINQUENT = 0x04,
}

export interface DecodedStatusFlags {
  isComplete: boolean;
  isExtended: boolean;
  isDelinquent: boolean;
}
