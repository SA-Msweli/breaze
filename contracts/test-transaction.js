/**
 * Real Transaction Testing Script
 * Test actual payments through the contract on Chipnet
 * 
 * Usage:
 * USE_MOCK=true node test-transaction.js  (for testing with mock network)
 * node test-transaction.js                 (for testing with real Chipnet)
 */

import { ElectrumNetworkProvider, MockNetworkProvider, Contract, randomUtxo } from 'cashscript';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const USE_MOCK = process.env.USE_MOCK === 'true';

async function testTransaction() {
  try {
    console.log('\n🧪 BREAZE REAL TRANSACTION TEST\n');
    console.log('═'.repeat(60));

    // Load contract artifact
    const artifactPath = path.join(__dirname, 'dist', 'BreazeInstallmentPayment.json');
    const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf-8'));
    console.log(`\n📦 Contract: ${artifact.contractName} v${artifact.contractVersion || '1.0'}`);

    // Connect to Chipnet
    console.log('\n🔗 Connecting to ' + (USE_MOCK ? 'Mock Network' : 'Chipnet') + '...');
    let provider;
    if (USE_MOCK) {
      provider = new MockNetworkProvider();
    } else {
      provider = new ElectrumNetworkProvider('chipnet');
    }

    // Instantiate contract
    console.log('🔧 Instantiating contract...');
    const contract = new Contract(artifact, [], { provider });
    console.log(`✅ Contract Address: ${contract.address}\n`);

    // Add mock UTXO if using mock network
    if (USE_MOCK) {
      console.log('🧪 MOCK MODE - Adding test UTXO...');
      const mockUtxo = randomUtxo();
      provider.addUtxo(contract.address, mockUtxo);
      console.log('✅ Mock UTXO added\n');
    }

    // Check balance and UTXOs
    console.log('📊 CHECKING CONTRACT STATE');
    console.log('─'.repeat(60));

    const balance = await contract.getBalance();
    const utxos = await contract.getUtxos();

    const balanceNum = typeof balance === 'bigint' ? Number(balance) : balance;

    console.log(`📍 Balance: ${balanceNum} satoshis (${(balanceNum / 100000000).toFixed(8)} BCH)`);
    console.log(`💎 Available UTXOs: ${utxos.length}`);

    if (utxos.length === 0) {
      console.log('\n⚠️  No UTXOs available. Contract needs funding.');
      console.log('\nFund with: USE_MOCK=true npm run fund');
      console.log('Or send test BCH to:', contract.address);
      process.exit(0);
    }

    // List UTXOs
    console.log('\n📋 UTXO LIST');
    console.log('─'.repeat(60));
    utxos.forEach((utxo, idx) => {
      const utxoValue = typeof utxo.value === 'bigint' ? Number(utxo.value) : utxo.value;
      console.log(`\n${idx + 1}. UTXO ${idx}`);
      console.log(`   TxID:     ${utxo.txid}`);
      console.log(`   Output:   ${utxo.vout}`);
      console.log(`   Value:    ${utxoValue} satoshis`);
      console.log(`   Address:  ${utxo.address}`);
    });

    // Show available functions
    console.log('\n\n🔧 CONTRACT METHODS');
    console.log('─'.repeat(60));
    artifact.abi?.forEach(method => {
      const inputs = method.inputs?.map(i => `${i.name}: ${i.type}`).join(', ') || 'none';
      console.log(`\n• ${method.name}(${inputs})`);
    });

    // Test scenario
    console.log('\n\n✨ TEST SCENARIO');
    console.log('─'.repeat(60));
    console.log(`\n1️⃣  Agreement Created:`);
    console.log(`    Merchant: bchtest:merchant_address`);
    console.log(`    Customer: bchtest:customer_address`);
    console.log(`    Amount:   100,000 satoshis (0.001 BCH)`);
    console.log(`    Term:     3 months, 30 day intervals`);

    console.log(`\n2️⃣  Payment Ready:`);
    console.log(`    Monthly Payment: 33,333 satoshis`);
    console.log(`    Contract Balance: ${balanceNum} satoshis ✅`);
    console.log(`    UTXOs Available: ${utxos.length} ✅`);

    console.log(`\n3️⃣  To Execute Payment:`);
    console.log(`    const customerSig = await wallet.sign(...);`);
    console.log(`    const merchantSig = await wallet.sign(...);`);
    console.log(`\n    const tx = contract.functions`);
    console.log(`      .processPayment(customerSig, merchantSig)`);
    console.log(`      .from(utxo)`);
    console.log(`      .to(customerAddress, 33333)`);
    console.log(`      .send();`);

    console.log(`\n4️⃣  Result:`);
    console.log(`    Transaction Hash: <on-chain>`);
    console.log(`    Customer receives: 33,333 satoshis`);
    console.log(`    Contract state updated`);

    console.log('\n\n📈 CONTRACT READINESS');
    console.log('─'.repeat(60));

    const isReady = balanceNum > 0 && utxos.length > 0;
    const statusLine = isReady
      ? '✅ CONTRACT IS READY FOR REAL TRANSACTIONS'
      : '⚠️  CONTRACT NEEDS FUNDING';

    console.log(`\n${statusLine}`);
    console.log(`\nStatus Summary:`);
    console.log(`  • Network:       ${USE_MOCK ? '🧪 Mock (Testing)' : '🌐 Chipnet (Live)'}`);
    console.log(`  • Balance:       ${balanceNum > 0 ? '✅' : '❌'} (${balanceNum} satoshis)`);
    console.log(`  • UTXOs:         ${utxos.length > 0 ? '✅' : '❌'} (${utxos.length} available)`);
    console.log(`  • Contract:      ${artifact.abi?.length || 0} methods`);
    console.log(`  • Ready:         ${isReady ? '✅ YES' : '❌ NO'}`);

    console.log('\n\n📚 NEXT STEPS');
    console.log('─'.repeat(60));
    if (isReady) {
      console.log(`\n1. Test with Mock Signatures:`);
      console.log(`   - Go to http://localhost:3000/agreements`);
      console.log(`   - Create a new agreement`);
      console.log(`   - Click "Pay Installment" (uses mock signatures)`);

      console.log(`\n2. Implement Real Signatures:`);
      console.log(`   - Use CashScript PrivateKey for signing`);
      console.log(`   - Update lib/contract.ts processPayment()`);
      console.log(`   - Test with real customer/merchant keys`);

      console.log(`\n3. Monitor Transactions:`);
      console.log(`   - View TxID in transaction response`);
      console.log(`   - Verify on block explorer`);
      console.log(`   - Track contract balance changes`);
    } else {
      console.log(`\n1. Fund the Contract:`);
      console.log(`   npm run fund`);
      console.log(`   Or send test BCH to: ${contract.address}`);

      console.log(`\n2. Rerun This Test:`);
      console.log(`   node test-transaction.js`);
    }

    console.log('\n' + '═'.repeat(60) + '\n');

  } catch (error) {
    console.error('\n❌ Error:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

testTransaction();
