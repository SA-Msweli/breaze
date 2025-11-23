export enum ErrorType {
  WALLET_NOT_CONNECTED = 'WALLET_NOT_CONNECTED',
  WALLET_CONNECTION_FAILED = 'WALLET_CONNECTION_FAILED',
  WALLET_DISCONNECTION_FAILED = 'WALLET_DISCONNECTION_FAILED',
  INVALID_ADDRESS = 'INVALID_ADDRESS',
  INVALID_AMOUNT = 'INVALID_AMOUNT',
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  TRANSACTION_FAILED = 'TRANSACTION_FAILED',
  TRANSACTION_REJECTED = 'TRANSACTION_REJECTED',
  NETWORK_ERROR = 'NETWORK_ERROR',
  CONTRACT_NOT_FOUND = 'CONTRACT_NOT_FOUND',
  INVALID_NFT_COMMITMENT = 'INVALID_NFT_COMMITMENT',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export const ERROR_MESSAGES: Record<ErrorType, string> = {
  [ErrorType.WALLET_NOT_CONNECTED]: 'Please connect your wallet to continue',
  [ErrorType.WALLET_CONNECTION_FAILED]: 'Failed to connect wallet. Please try again',
  [ErrorType.WALLET_DISCONNECTION_FAILED]: 'Failed to disconnect wallet',
  [ErrorType.INVALID_ADDRESS]: 'Invalid Bitcoin Cash address format',
  [ErrorType.INVALID_AMOUNT]: 'Invalid amount. Please enter a valid number',
  [ErrorType.INSUFFICIENT_BALANCE]: 'Insufficient balance to complete transaction',
  [ErrorType.TRANSACTION_FAILED]: 'Transaction failed. Please try again',
  [ErrorType.TRANSACTION_REJECTED]: 'Transaction was rejected by user',
  [ErrorType.NETWORK_ERROR]: 'Network error. Please check your connection and try again',
  [ErrorType.CONTRACT_NOT_FOUND]: 'Contract not found at the specified address',
  [ErrorType.INVALID_NFT_COMMITMENT]: 'Invalid NFT commitment data',
  [ErrorType.VALIDATION_ERROR]: 'Validation error. Please check your inputs',
  [ErrorType.UNKNOWN_ERROR]: 'An unexpected error occurred',
};

export class AppError extends Error {
  type: ErrorType;
  originalError?: Error;

  constructor(type: ErrorType, message?: string, originalError?: Error) {
    super(message || ERROR_MESSAGES[type]);
    this.name = 'AppError';
    this.type = type;
    this.originalError = originalError;
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof AppError) {
    return error.message;
  }

  if (error instanceof Error) {
    if (error.message.includes('User rejected')) {
      return ERROR_MESSAGES[ErrorType.TRANSACTION_REJECTED];
    }
    if (error.message.includes('network') || error.message.includes('timeout')) {
      return ERROR_MESSAGES[ErrorType.NETWORK_ERROR];
    }
    if (error.message.includes('insufficient')) {
      return ERROR_MESSAGES[ErrorType.INSUFFICIENT_BALANCE];
    }
    if (error.message.includes('address')) {
      return ERROR_MESSAGES[ErrorType.INVALID_ADDRESS];
    }
    return error.message;
  }

  if (typeof error === 'string') {
    return error;
  }

  return ERROR_MESSAGES[ErrorType.UNKNOWN_ERROR];
}

export function isWalletError(error: unknown): boolean {
  if (error instanceof AppError) {
    return [
      ErrorType.WALLET_NOT_CONNECTED,
      ErrorType.WALLET_CONNECTION_FAILED,
      ErrorType.WALLET_DISCONNECTION_FAILED,
    ].includes(error.type);
  }
  return false;
}

export function isValidationError(error: unknown): boolean {
  if (error instanceof AppError) {
    return [
      ErrorType.INVALID_ADDRESS,
      ErrorType.INVALID_AMOUNT,
      ErrorType.VALIDATION_ERROR,
    ].includes(error.type);
  }
  return false;
}

export function isTransactionError(error: unknown): boolean {
  if (error instanceof AppError) {
    return [
      ErrorType.TRANSACTION_FAILED,
      ErrorType.TRANSACTION_REJECTED,
      ErrorType.INSUFFICIENT_BALANCE,
    ].includes(error.type);
  }
  return false;
}

export function isNetworkError(error: unknown): boolean {
  if (error instanceof AppError) {
    return error.type === ErrorType.NETWORK_ERROR;
  }
  if (error instanceof Error) {
    return error.message.includes('network') || error.message.includes('timeout');
  }
  return false;
}
