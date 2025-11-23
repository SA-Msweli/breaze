import { ElectrumNetworkProvider, MockNetworkProvider, Contract, randomUtxo } from 'cashscript';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Contract address to fund
const CONTRACT_ADDRESS = 'bchtest:pdvmx2vy0p7qmepphhwwgey3ctptj08ykkau2u5mdslu9gzwcf4uj4qnrvekd';

// Amount to send in satoshis
const AMOUNT_SATOSHIS = 100000n; // 0.001 BCH for testing

// Check if using mock network from environment variable
const USE_MOCK = process.env.USE_MOCK === 'true';

async function fundContract() {
  try {
    console.log('📦 Loading contract artifact...');

    // Load the compiled contract artifact
    const artifactPath = path.join(__dirname, 'dist', 'BreazeInstallmentPayment.json');
    if (!fs.existsSync(artifactPath)) {
      console.error('❌ ERROR: Contract artifact not found');
      console.error(`Expected: ${artifactPath}`);
      console.error('Run: npm run build');
      process.exit(1);
    }

    const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf-8'));
    console.log(`✓ Loaded: ${artifact.contractName}`);

    // Initialize network provider
    let provider;
    if (USE_MOCK) {
      console.log('🧪 Using MockNetworkProvider (testing mode)');
      provider = new MockNetworkProvider();
    } else {
      console.log('🌐 Connecting to Chipnet...');
      provider = new ElectrumNetworkProvider('chipnet');
    }

    // Instantiate contract (no constructor arguments for BreazeInstallmentPayment)
    console.log('🔧 Instantiating contract...');
    const contractArguments = [];
    const contract = new Contract(artifact, contractArguments, { provider });

    console.log(`\n✓ Contract Address: ${contract.address}`);

    if (USE_MOCK) {
      console.log('\n🧪 MOCK MODE - Adding test UTXO...');
      const mockUtxo = randomUtxo();
      provider.addUtxo(contract.address, mockUtxo);
      console.log(`✓ Added mock UTXO: ${mockUtxo.value} satoshis`);
    }

    // Get contract balance and UTXOs
    const balance = await contract.getBalance();
    const utxos = await contract.getUtxos();

    console.log(`✓ Current Balance: ${balance} satoshis`);
    console.log(`✓ Available UTXOs: ${utxos.length}`);

    if (utxos.length === 0) {
      console.log('\n📌 Contract is not yet funded.');
      console.log(`\n💰 To fund the contract on Chipnet, send test BCH to:`);
      console.log(`   ${contract.address}`);
      console.log(`\nMinimum recommended: 0.001 BCH (100,000 satoshis)`);
      console.log(`\n📚 CashScript Docs recommend using MockNetworkProvider for testing:`);
      console.log(`   USE_MOCK=true npm run fund`);
      console.log(`   This simulates funding without real test BCH!`);
      console.log(`\n💳 For real Chipnet funding, get test BCH from:`);
      console.log(`   1. Paytaca: Send from your testnet wallet`);
      console.log(`   2. Bitcoin.com: Use their testnet wallet`);
      console.log(`   3. Electron Cash: Switch to testnet and send`);
      console.log(`\n✅ After funding, run: npm run fund`);
    } else {
      console.log('\n✅ SUCCESS! Contract is funded and ready to use!');
      console.log(`\nUTXOs available:`);
      utxos.forEach((utxo, i) => {
        console.log(`  ${i + 1}. ${utxo.value} satoshis (${utxo.txid}:${utxo.vout})`);
      });
    }

  } catch (error) {
    console.error('\n❌ Error:');
    console.error(`   ${error.message}`);
    process.exit(1);
  }
}

fundContract();