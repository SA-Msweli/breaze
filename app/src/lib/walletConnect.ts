import SignClient from '@walletconnect/sign-client';
import { WalletConnectModal } from '@walletconnect/modal';
import type { SessionTypes } from '@walletconnect/types';
import type { WcTransactionObject } from 'cashscript';
import { stringify } from '@bitauth/libauth';
import { config } from './config';

export interface SignedTxObject {
  signedTransaction: string;
  signedTransactionHash: string;
}

let signClient: SignClient | null = null;
let walletConnectModal: WalletConnectModal | null = null;
let connectedChain: string = 'bch:1'; // bch:0 for mainnet, bch:1 for testnet/chipnet
let session: SessionTypes.Struct | null = null;
let initializationPromise: Promise<void> | null = null;

/**
 * Detect if the user is on a mobile device
 */
export function isMobile(): boolean {
  if (typeof window === 'undefined') return false;
  
  const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
  
  // Check for mobile devices
  return /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase());
}

/**
 * Generate deeplink for mobile wallet apps
 */
export function generateDeeplink(uri: string): string {
  // Paytaca wallet deeplink format
  const encodedUri = encodeURIComponent(uri);
  return `paytaca://wc?uri=${encodedUri}`;
}

/**
 * Initialize WalletConnect SignClient and Modal using config.walletConnect.projectId
 */
export async function initializeWalletConnect(): Promise<void> {
  // If already initialized, return immediately
  if (signClient && walletConnectModal) return;
  
  // If initialization is in progress, wait for it
  if (initializationPromise) return initializationPromise;

  if (!config.walletConnect.projectId) {
    throw new Error('WalletConnect Project ID is not configured. Please set NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID in your .env.local file.');
  }

  // Create initialization promise
  initializationPromise = SignClient.init({
    projectId: config.walletConnect.projectId,
    metadata: {
      name: 'Breaze BNPL',
      description: 'Buy-Now-Pay-Later on Bitcoin Cash',
      url: typeof window !== 'undefined' ? window.location.origin : 'https://breaze.cash',
      icons: ['https://breaze.cash/icon.png'],
    },
  }).then((client) => {
    signClient = client;
    
    // Initialize WalletConnect Modal
    // Use bch:0 for mainnet, bch:1 for testnet/chipnet
    const chainId = config.network === 'mainnet' ? 'bch:0' : 'bch:1';
    walletConnectModal = new WalletConnectModal({
      projectId: config.walletConnect.projectId,
      chains: [chainId],
    });
    
    initializationPromise = null;
  });

  await initializationPromise;
}

/**
 * Create WalletConnect session with bitcoincash namespace
 */
export async function createSession(): Promise<string> {
  if (!signClient || !walletConnectModal) await initializeWalletConnect();

  // Use bch:0 for mainnet, bch:1 for testnet/chipnet
  const networkChain = config.network === 'mainnet' ? 'bch:0' : 'bch:1';

  console.log('[WalletConnect] Creating session for chain:', networkChain);

  const { uri, approval } = await signClient!.connect({
    optionalNamespaces: {
      bch: {
        methods: ['bch_signTransaction', 'bch_getAddresses'],
        chains: [networkChain],
        events: ['chainChanged', 'accountsChanged'],
      },
    },
  });

  if (uri) {
    console.log('[WalletConnect] Connection URI generated:', uri);
    
    // Open WalletConnect Modal with QR code
    await walletConnectModal!.openModal({ uri });
    console.log('[WalletConnect] Modal opened, waiting for wallet connection...');
  } else {
    console.error('[WalletConnect] No URI generated');
    throw new Error('Failed to generate WalletConnect URI');
  }

  console.log('[WalletConnect] Waiting for wallet approval...');
  session = await approval();
  console.log('[WalletConnect] Session approved!', session);
  
  // Close modal after successful connection
  walletConnectModal!.closeModal();
  
  const chains = session.namespaces.bch?.chains || [];
  connectedChain = chains[0] || networkChain;

  return uri || '';
}

/**
 * Sign a transaction using WalletConnect
 */
export async function signWcTransaction(
  wcTransactionObj: WcTransactionObject
): Promise<SignedTxObject | undefined> {
  if (!signClient || !session) {
    throw new Error('WalletConnect not initialized. Please connect first.');
  }

  try {
    const result = await signClient.request({
      chainId: connectedChain,
      topic: session.topic,
      request: {
        method: 'bch_signTransaction',
        params: JSON.parse(stringify(wcTransactionObj)),
      },
    });

    return result as SignedTxObject;
  } catch (error) {
    console.error('Failed to sign transaction:', error);
    return undefined;
  }
}

/**
 * Get connected addresses using bch_getAddresses
 */
export async function getConnectedAddresses(): Promise<string[]> {
  if (!signClient || !session) {
    throw new Error('WalletConnect not initialized. Please connect first.');
  }

  try {
    const addresses = await signClient.request<string[]>({
      chainId: connectedChain,
      topic: session.topic,
      request: {
        method: 'bch_getAddresses',
        params: {},
      },
    });

    return addresses || [];
  } catch (error) {
    console.error('Failed to get addresses:', error);
    throw new Error('Failed to retrieve wallet addresses');
  }
}

/**
 * Disconnect WalletConnect session and clear session state properly
 */
export async function disconnectWalletConnect(): Promise<void> {
  if (!signClient || !session) {
    session = null;
    return;
  }

  try {
    await signClient.disconnect({
      topic: session.topic,
      reason: {
        code: 6000,
        message: 'User disconnected',
      },
    });
  } catch (error) {
    console.error('Error disconnecting WalletConnect:', error);
  } finally {
    session = null;
    connectedChain = config.network === 'mainnet' ? 'bch:0' : 'bch:1';
    
    // Close modal if open
    if (walletConnectModal) {
      walletConnectModal.closeModal();
    }
  }
}

/**
 * Check if wallet is connected
 */
export function isConnected(): boolean {
  return session !== null;
}

/**
 * Check for existing WalletConnect session on page load
 */
export async function checkExistingSession(): Promise<boolean> {
  if (!signClient) {
    await initializeWalletConnect();
  }

  if (!signClient) return false;

  const sessions = signClient.session.getAll();
  if (sessions.length > 0) {
    session = sessions[sessions.length - 1];
    const chains = session.namespaces.bch?.chains || [];
    connectedChain = chains[0] || (config.network === 'mainnet' ? 'bch:0' : 'bch:1');
    return true;
  }

  return false;
}

/**
 * Get current session info
 */
export function getSessionInfo() {
  return {
    isConnected: isConnected(),
    chain: connectedChain,
    session,
  };
}
