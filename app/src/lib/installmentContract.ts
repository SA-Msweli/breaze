import { Contract, TransactionBuilder, placeholderP2PKHUnlocker, ElectrumNetworkProvider } from 'cashscript';
import { signWcTransaction, type SignedTxObject } from './walletConnect';
import { buildNFTCommitment, addressToHash160 } from './nftCommitment';
import { config } from './config';
import type { AgreementData } from '../types/agreement';

/**
 * Helper function to get a specific UTXO by address
 */
async function getUtxoByAddress(provider: ElectrumNetworkProvider, address: string) {
  const utxos = await provider.getUtxos(address);
  if (!utxos || utxos.length === 0) {
    return null;
  }
  return utxos[0];
}

/**
 * Create an installment payment agreement
 */
export async function createAgreement(
  provider: ElectrumNetworkProvider,
  userAddress: string,
  merchantAddress: string,
  customerAddress: string,
  installmentAmount: bigint,
  totalDebt: bigint
): Promise<SignedTxObject | undefined> {
  try {
    const merchantHash = addressToHash160(merchantAddress);
    const customerHash = addressToHash160(customerAddress);
    
    const nftCommitment = buildNFTCommitment(
      merchantHash,
      customerHash,
      installmentAmount,
      totalDebt,
      0x00
    );

    const userUtxos = await provider.getUtxos(userAddress);
    if (!userUtxos || userUtxos.length === 0) {
      throw new Error('No UTXOs available for user address');
    }

    const placeholderUnlocker = placeholderP2PKHUnlocker(userAddress);
    const transactionBuilder = new TransactionBuilder({ provider });
    transactionBuilder.addInputs(userUtxos, placeholderUnlocker);

    const contractAddress = config.contract.address;
    if (!contractAddress) {
      throw new Error('Contract address not configured');
    }

    const stateUtxoAmount = totalDebt + 1000n;

    transactionBuilder.addOutput({
      to: contractAddress,
      amount: stateUtxoAmount,
      token: {
        amount: 0n,
        category: contractAddress,
        nft: {
          capability: 'none',
          commitment: nftCommitment
        }
      }
    });

    const wcTransactionObj = transactionBuilder.generateWcTransactionObject({
      broadcast: true,
      userPrompt: `Create BNPL Agreement - ${(totalDebt / 100000000n).toString()} BCH`
    });

    return await signWcTransaction(wcTransactionObj);
  } catch (error) {
    console.error('Failed to create installment agreement:', error);
    return undefined;
  }
}

/**
 * Process an installment payment (auto-approved, no signatures required)
 */
export async function processPayment(
  provider: ElectrumNetworkProvider,
  userAddress: string,
  contractAddress: string,
  stateUtxoAddress: string,
  agreementData: AgreementData,
  contractArtifact: any
): Promise<SignedTxObject | undefined> {
  try {
    const userUtxos = await provider.getUtxos(userAddress);
    if (!userUtxos || userUtxos.length === 0) {
      throw new Error('No UTXOs available for user address');
    }

    const stateUtxo = await getUtxoByAddress(provider, stateUtxoAddress);
    if (!stateUtxo) {
      throw new Error('State UTXO not found');
    }

    const contractUtxo = await getUtxoByAddress(provider, contractAddress);
    if (!contractUtxo) {
      throw new Error('Contract UTXO not found');
    }

    const newRemainingDebt = agreementData.remainingDebt - agreementData.installmentAmount;
    let newStatusFlags = agreementData.statusFlags;
    if (newRemainingDebt <= 0n) {
      newStatusFlags = newStatusFlags | 0x01;
    }

    const merchantHash = addressToHash160(agreementData.merchantAddress);
    const customerHash = addressToHash160(agreementData.customerAddress);
    
    const newNftCommitment = buildNFTCommitment(
      merchantHash,
      customerHash,
      agreementData.installmentAmount,
      newRemainingDebt,
      newStatusFlags
    );

    const contract = new Contract(contractArtifact, [], { provider });
    const transactionBuilder = new TransactionBuilder({ provider });

    const placeholderUnlocker = placeholderP2PKHUnlocker(userAddress);
    transactionBuilder.addInput(userUtxos[0], placeholderUnlocker);
    transactionBuilder.addInput(stateUtxo, contract.unlock.processPayment());
    transactionBuilder.addInput(contractUtxo, placeholderUnlocker);

    transactionBuilder.addOutput({
      to: agreementData.merchantAddress,
      amount: agreementData.installmentAmount
    });

    const minerFee = 1000n;
    const balanceAfterPayment = contractUtxo.satoshis - agreementData.installmentAmount - minerFee;
    transactionBuilder.addOutput({
      to: contractAddress,
      amount: balanceAfterPayment
    });

    transactionBuilder.addOutput({
      to: stateUtxoAddress,
      amount: stateUtxo.satoshis,
      token: {
        amount: 0n,
        category: stateUtxo.token?.category || '',
        nft: {
          capability: 'none',
          commitment: newNftCommitment
        }
      }
    });

    const wcTransactionObj = transactionBuilder.generateWcTransactionObject({
      broadcast: true,
      userPrompt: `Process Payment - ${(agreementData.installmentAmount / 100000000n).toString()} BCH`
    });

    return await signWcTransaction(wcTransactionObj);
  } catch (error) {
    console.error('Failed to process payment:', error);
    return undefined;
  }
}

/**
 * Get agreement details from blockchain
 */
export async function getAgreementDetails(
  provider: ElectrumNetworkProvider,
  contractAddress: string
): Promise<AgreementData | null> {
  try {
    const utxo = await getUtxoByAddress(provider, contractAddress);
    if (!utxo || !utxo.token?.nft?.commitment) {
      return null;
    }

    const { parseNFTCommitment, hash160ToAddress, decodeStatusFlags } = await import('./nftCommitment');
    
    const nftData = parseNFTCommitment(utxo.token.nft.commitment);

    const merchantAddress = hash160ToAddress(nftData.merchantHash);
    const customerAddress = hash160ToAddress(nftData.customerHash);

    const { isComplete, isExtended, isDelinquent } = decodeStatusFlags(nftData.statusFlags);

    const totalDebt = nftData.remainingDebt + (nftData.installmentAmount * BigInt(0));
    const paymentsCompleted = totalDebt > 0n 
      ? Number((totalDebt - nftData.remainingDebt) / nftData.installmentAmount)
      : 0;
    const paymentsRemaining = nftData.remainingDebt > 0n
      ? Number(nftData.remainingDebt / nftData.installmentAmount)
      : 0;
    const completionPercentage = paymentsCompleted + paymentsRemaining > 0
      ? (paymentsCompleted / (paymentsCompleted + paymentsRemaining)) * 100
      : 0;

    return {
      merchantAddress,
      customerAddress,
      installmentAmount: nftData.installmentAmount,
      remainingDebt: nftData.remainingDebt,
      statusFlags: nftData.statusFlags,
      isComplete,
      isExtended,
      isDelinquent,
      paymentsCompleted,
      paymentsRemaining,
      completionPercentage
    };
  } catch (error) {
    console.error('Failed to get agreement details:', error);
    return null;
  }
}

/**
 * Apply late charge to delinquent agreement
 */
export async function applyLateCharge(
  provider: ElectrumNetworkProvider,
  stateUtxoAddress: string,
  chargeAmount: bigint,
  agreementData: AgreementData,
  contractArtifact: any
): Promise<SignedTxObject | undefined> {
  try {
    const stateUtxo = await getUtxoByAddress(provider, stateUtxoAddress);
    if (!stateUtxo) {
      throw new Error('State UTXO not found');
    }

    const newRemainingDebt = agreementData.remainingDebt + chargeAmount;
    const newStatusFlags = agreementData.statusFlags | 0x04;

    const merchantHash = addressToHash160(agreementData.merchantAddress);
    const customerHash = addressToHash160(agreementData.customerAddress);
    
    const newNftCommitment = buildNFTCommitment(
      merchantHash,
      customerHash,
      agreementData.installmentAmount,
      newRemainingDebt,
      newStatusFlags
    );

    const contract = new Contract(contractArtifact, [], { provider });
    const transactionBuilder = new TransactionBuilder({ provider });

    const { placeholderSignature } = await import('cashscript');
    const placeholderSig = placeholderSignature();

    transactionBuilder.addInput(
      stateUtxo,
      contract.unlock.applyLateCharge(placeholderSig, chargeAmount)
    );

    transactionBuilder.addOutput({
      to: stateUtxoAddress,
      amount: stateUtxo.satoshis,
      token: {
        amount: 0n,
        category: stateUtxo.token?.category || '',
        nft: {
          capability: 'none',
          commitment: newNftCommitment
        }
      }
    });

    const wcTransactionObj = transactionBuilder.generateWcTransactionObject({
      broadcast: true,
      userPrompt: `Apply Late Charge - ${(chargeAmount / 100000000n).toString()} BCH`
    });

    return await signWcTransaction(wcTransactionObj);
  } catch (error) {
    console.error('Failed to apply late charge:', error);
    return undefined;
  }
}

/**
 * Extend payment period (requires dual signatures)
 */
export async function extendPeriod(
  provider: ElectrumNetworkProvider,
  stateUtxoAddress: string,
  agreementData: AgreementData,
  contractArtifact: any
): Promise<SignedTxObject | undefined> {
  try {
    if ((agreementData.statusFlags & 0x02) !== 0) {
      throw new Error('Agreement already extended');
    }

    const stateUtxo = await getUtxoByAddress(provider, stateUtxoAddress);
    if (!stateUtxo) {
      throw new Error('State UTXO not found');
    }

    const newStatusFlags = agreementData.statusFlags | 0x02;

    const merchantHash = addressToHash160(agreementData.merchantAddress);
    const customerHash = addressToHash160(agreementData.customerAddress);
    
    const newNftCommitment = buildNFTCommitment(
      merchantHash,
      customerHash,
      agreementData.installmentAmount,
      agreementData.remainingDebt,
      newStatusFlags
    );

    const contract = new Contract(contractArtifact, [], { provider });
    const transactionBuilder = new TransactionBuilder({ provider });

    const { placeholderSignature } = await import('cashscript');
    const customerSig = placeholderSignature();
    const merchantSig = placeholderSignature();

    transactionBuilder.addInput(
      stateUtxo,
      contract.unlock.extendPeriod(customerSig, merchantSig)
    );

    transactionBuilder.addOutput({
      to: stateUtxoAddress,
      amount: stateUtxo.satoshis,
      token: {
        amount: 0n,
        category: stateUtxo.token?.category || '',
        nft: {
          capability: 'none',
          commitment: newNftCommitment
        }
      }
    });

    const wcTransactionObj = transactionBuilder.generateWcTransactionObject({
      broadcast: true,
      userPrompt: 'Extend Payment Period'
    });

    return await signWcTransaction(wcTransactionObj);
  } catch (error) {
    console.error('Failed to extend period:', error);
    return undefined;
  }
}
