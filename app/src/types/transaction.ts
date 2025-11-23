import type { TransactionCommon, Input, Output } from '@bitauth/libauth';

export interface WcSourceOutput extends Input, Output {
  contract?: {
    abiFunction: AbiFunction;
    redeemScript: Uint8Array;
    artifact: Partial<Artifact>;
  };
}

export interface WcTransactionObject {
  transaction: TransactionCommon;
  sourceOutputs: WcSourceOutput[];
  broadcast?: boolean;
  userPrompt?: string;
}

export interface SignedTxObject {
  signedTransaction: string;
  signedTransactionHash: string;
}

export interface AbiFunction {
  name: string;
  inputs: Array<{
    name: string;
    type: string;
  }>;
}

export interface Artifact {
  contractName: string;
  constructorInputs: Array<{
    name: string;
    type: string;
  }>;
  abi: AbiFunction[];
  bytecode: string;
  source: string;
  compiler: {
    name: string;
    version: string;
  };
  updatedAt: string;
}

export type TransactionStatus = 'idle' | 'pending' | 'confirmed' | 'failed';

export interface TransactionResult {
  txid: string;
  hex: string;
  status: TransactionStatus;
  error?: string;
}
