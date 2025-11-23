/**
 * NFT Commitment Utilities
 * 
 * Functions to pack/unpack 128-byte NFT commitments for the BreazeInstallmentPayment contract.
 * 
 * NFT Commitment Structure (128 bytes = 256 hex chars):
 * - Bytes 0-19:   Merchant hash (20 bytes)
 * - Bytes 20-39:  Customer hash (20 bytes)
 * - Bytes 40-47:  Installment amount (8 bytes, big-endian)
 * - Bytes 48-55:  Remaining debt (8 bytes, big-endian)
 * - Byte 56:      Status flags (1 byte)
 * - Bytes 57-127: Reserved (71 bytes, zeros)
 */

import {
  decodeCashAddress,
  encodeCashAddress,
  CashAddressType,
  binToHex,
  hexToBin
} from '@bitauth/libauth';

/**
 * NFT Commitment interface matching the contract state
 */
export interface NFTCommitment {
  merchantHash: string;      // 40 hex chars (20 bytes)
  customerHash: string;      // 40 hex chars (20 bytes)
  installmentAmount: bigint; // 8 bytes
  remainingDebt: bigint;     // 8 bytes
  statusFlags: number;       // 1 byte
  paymentHistory: string;    // 142 hex chars (71 bytes, reserved)
}

/**
 * Status flags for agreement state
 */
export enum StatusFlags {
  COMPLETE = 0x01,    // All payments made
  EXTENDED = 0x02,    // Period extended
  DELINQUENT = 0x04   // Late payment
}

/**
 * Decoded status flags
 */
export interface DecodedStatusFlags {
  isComplete: boolean;
  isExtended: boolean;
  isDelinquent: boolean;
}

/**
 * Convert a Bitcoin Cash address to hash160 (20-byte hash)
 * 
 * @param address - BCH address (with or without 'bitcoincash:' prefix)
 * @returns 40-character hex string (20 bytes)
 */
export function addressToHash160(address: string): string {
  // Decode the cash address
  const decoded = decodeCashAddress(address);
  
  if (typeof decoded === 'string') {
    throw new Error(`Invalid address: ${decoded}`);
  }
  
  // Extract the payload (hash160)
  const hash160Hex = binToHex(decoded.payload);
  
  return hash160Hex;
}

/**
 * Convert hash160 (20-byte hash) to Bitcoin Cash address
 * 
 * @param hash - 40-character hex string (20 bytes)
 * @returns BCH address with 'bitcoincash:' prefix
 */
export function hash160ToAddress(hash: string): string {
  // Convert hex to binary
  const payload = hexToBin(hash);
  
  // Encode as P2PKH cash address
  const result = encodeCashAddress({
    prefix: 'bitcoincash',
    type: CashAddressType.p2pkh,
    payload
  });
  
  if (typeof result === 'string') {
    return result;
  }
  
  // Result is an object with address property on success
  if ('address' in result) {
    return result.address;
  }
  
  throw new Error(`Failed to encode cash address: ${JSON.stringify(result)}`);
}

/**
 * Build a 128-byte NFT commitment from agreement parameters
 * 
 * @param merchantHash - 40-char hex string (20 bytes)
 * @param customerHash - 40-char hex string (20 bytes)
 * @param installmentAmount - Amount per payment in satoshis
 * @param remainingDebt - Total remaining debt in satoshis
 * @param statusFlags - Bitwise status flags (default: 0x00)
 * @returns 256-character hex string (128 bytes)
 */
export function buildNFTCommitment(
  merchantHash: string,
  customerHash: string,
  installmentAmount: bigint,
  remainingDebt: bigint,
  statusFlags: number = 0x00
): string {
  // Validate inputs
  if (merchantHash.length !== 40) {
    throw new Error(`Invalid merchant hash length: expected 40, got ${merchantHash.length}`);
  }
  if (customerHash.length !== 40) {
    throw new Error(`Invalid customer hash length: expected 40, got ${customerHash.length}`);
  }
  if (statusFlags < 0 || statusFlags > 255) {
    throw new Error(`Invalid status flags: must be 0-255, got ${statusFlags}`);
  }
  
  // Convert bigints to 8-byte hex strings (16 hex chars), big-endian
  const installmentHex = installmentAmount.toString(16).padStart(16, '0');
  const debtHex = remainingDebt.toString(16).padStart(16, '0');
  
  // Convert status flags to 2-char hex string
  const statusHex = statusFlags.toString(16).padStart(2, '0');
  
  // Reserved bytes (71 bytes = 142 hex chars)
  const reserved = '0'.repeat(142);
  
  // Concatenate all parts
  const nftCommitment = 
    merchantHash +      // Bytes 0-19 (40 chars)
    customerHash +      // Bytes 20-39 (40 chars)
    installmentHex +    // Bytes 40-47 (16 chars)
    debtHex +           // Bytes 48-55 (16 chars)
    statusHex +         // Byte 56 (2 chars)
    reserved;           // Bytes 57-127 (142 chars)
  
  // Validate total length
  if (nftCommitment.length !== 256) {
    throw new Error(`Invalid NFT commitment length: expected 256, got ${nftCommitment.length}`);
  }
  
  return nftCommitment;
}

/**
 * Parse a 128-byte NFT commitment into structured data
 * 
 * @param nftHex - 256-character hex string (128 bytes)
 * @returns Structured NFTCommitment object
 */
export function parseNFTCommitment(nftHex: string): NFTCommitment {
  // Validate input length
  if (nftHex.length !== 256) {
    throw new Error(`Invalid NFT commitment length: expected 256, got ${nftHex.length}`);
  }
  
  // Extract fields
  const merchantHash = nftHex.substring(0, 40);
  const customerHash = nftHex.substring(40, 80);
  const installmentHex = nftHex.substring(80, 96);
  const debtHex = nftHex.substring(96, 112);
  const statusHex = nftHex.substring(112, 114);
  const paymentHistory = nftHex.substring(114);
  
  // Convert hex to bigint/number
  const installmentAmount = BigInt('0x' + installmentHex);
  const remainingDebt = BigInt('0x' + debtHex);
  const statusFlags = parseInt(statusHex, 16);
  
  return {
    merchantHash,
    customerHash,
    installmentAmount,
    remainingDebt,
    statusFlags,
    paymentHistory
  };
}

/**
 * Decode status flags into human-readable boolean flags
 * 
 * @param flags - Bitwise status flags byte
 * @returns Decoded status flags object
 */
export function decodeStatusFlags(flags: number): DecodedStatusFlags {
  return {
    isComplete: (flags & StatusFlags.COMPLETE) !== 0,
    isExtended: (flags & StatusFlags.EXTENDED) !== 0,
    isDelinquent: (flags & StatusFlags.DELINQUENT) !== 0
  };
}

/**
 * Update an existing NFT commitment with new debt and status flags
 * 
 * @param currentNFT - Current 256-char hex NFT commitment
 * @param newRemainingDebt - New remaining debt in satoshis
 * @param newStatusFlags - New bitwise status flags
 * @returns Updated 256-character hex string (128 bytes)
 */
export function updateNFTCommitment(
  currentNFT: string,
  newRemainingDebt: bigint,
  newStatusFlags: number
): string {
  // Parse current NFT
  const parsed = parseNFTCommitment(currentNFT);
  
  // Rebuild with updated values
  return buildNFTCommitment(
    parsed.merchantHash,
    parsed.customerHash,
    parsed.installmentAmount,
    newRemainingDebt,
    newStatusFlags
  );
}
