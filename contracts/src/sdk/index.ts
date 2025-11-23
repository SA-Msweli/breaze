import { Contract, ElectrumNetworkProvider } from 'cashscript';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * CashScript SDK for Breaze Installment Payment Contract
 */

// Load contract artifact
const artifactPath = path.join(__dirname, '../../dist/BreazeInstallmentPayment.json');

function loadArtifact() {
  try {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf-8'));
    return artifact;
  } catch (error) {
    console.error('Failed to load contract artifact:', error);
    process.exit(1);
  }
}

/**
 * Create contract instance
 */
export async function createContractInstance() {
  const artifact = loadArtifact();
  const provider = new ElectrumNetworkProvider('chipnet');
  
  const contract = new Contract(artifact, [], {
    provider,
  });

  return { contract, provider, artifact };
}

/**
 * Get contract info
 */
export async function getContractInfo() {
  const { contract, artifact } = await createContractInstance();

  return {
    address: contract.address,
    name: artifact.contractName,
    version: artifact.version || '1.0',
    abi: artifact.abi,
  };
}

console.log('✅ Breaze SDK Initialized');
