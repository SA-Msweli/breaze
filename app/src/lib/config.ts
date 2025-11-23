import { ElectrumNetworkProvider } from 'cashscript';

interface Config {
  walletConnect: {
    projectId: string;
  };
  network: string;
  contract: {
    address: string;
    artifactPath: string;
  };
  explorer: {
    baseUrl: string;
    txUrl: (txHash: string) => string;
    addressUrl: (address: string) => string;
  };
}

const walletConnectProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || '';
const network = process.env.NEXT_PUBLIC_NETWORK || 'chipnet';
const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '';
const contractArtifactPath =
  process.env.NEXT_PUBLIC_CONTRACT_ARTIFACT ||
  './contracts/dist/BreazeInstallmentPayment.json';

function getExplorerBaseUrl(network: string): string {
  switch (network) {
    case 'mainnet':
      return 'https://blockchair.com/bitcoin-cash';
    case 'chipnet':
      return 'https://chipnet.imaginary.cash';
    default:
      return 'https://chipnet.imaginary.cash';
  }
}

export const config: Config = {
  walletConnect: {
    projectId: walletConnectProjectId,
  },
  network,
  contract: {
    address: contractAddress,
    artifactPath: contractArtifactPath,
  },
  explorer: {
    baseUrl: getExplorerBaseUrl(network),
    txUrl: (txHash: string) => `${getExplorerBaseUrl(network)}/tx/${txHash}`,
    addressUrl: (address: string) =>
      `${getExplorerBaseUrl(network)}/address/${address}`,
  },
};

export function getNetworkProvider(): ElectrumNetworkProvider {
  return new ElectrumNetworkProvider(config.network as 'mainnet' | 'chipnet' | 'testnet3' | 'testnet4');
}

export default config;
