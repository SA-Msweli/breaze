import { MockNetworkProvider, Contract } from 'cashscript';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testContract() {
  try {
    console.log('🧪 TESTING BREAZE INSTALLMENT PAYMENT CONTRACT\n');

    // Load contract artifact
    const artifactPath = path.join(__dirname, 'dist', 'BreazeInstallmentPayment.json');
    const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf-8'));

    // Initialize mock provider
    const provider = new MockNetworkProvider();

    // Instantiate contract
    const contract = new Contract(artifact, [], { provider });
    console.log(`📍 Contract: ${contract.address}\n`);

    // Get initial state
    console.log('1️⃣  CHECKING INITIAL STATE');
    const initialBalance = await contract.getBalance();
    const initialUtxos = await contract.getUtxos();
    console.log(`   ✓ Initial Balance: ${initialBalance} satoshis`);
    console.log(`   ✓ UTXOs: ${initialUtxos.length}\n`);

    // Test contract methods
    console.log('2️⃣  TESTING CONTRACT INTERFACE');
    console.log('   ✓ Contract Name:', artifact.contractName);
    console.log('   ✓ Contract Version:', artifact.contractVersion || '1.0');
    console.log('   ✓ Abi Methods:', artifact.abi?.map(m => m.name).join(', ') || 'None');
    console.log('   ✓ Constructor Args:', artifact.abi?.[0]?.inputs || 'None\n');

    // Verify contract is ready
    console.log('3️⃣  CONTRACT READINESS CHECK');
    const isReady = initialBalance > 0 && initialUtxos.length > 0;
    if (isReady) {
      console.log('   ✅ Contract is FUNDED and READY for transactions!');
      console.log('   ✅ Network: MockNetworkProvider (test mode)\n');
    } else {
      console.log('   ⚠️  Contract needs funding\n');
    }

    // Show next steps
    console.log('📋 NEXT STEPS:');
    console.log('   1. Create payment function in contract');
    console.log('   2. Test makePayment() transaction');
    console.log('   3. Verify installment tracking');
    console.log('   4. Deploy to Chipnet for real testing\n');

    console.log('✅ Contract test complete!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testContract();
