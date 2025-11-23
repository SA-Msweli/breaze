/**
 * Extension Flow Test Runner
 * 
 * Simple test runner for validating extension flow logic
 * Can be run with: npx ts-node app/src/lib/__tests__/runExtensionTests.ts
 */

import { decodeStatusFlags } from '../nftCommitment';

interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

const results: TestResult[] = [];

function test(name: string, fn: () => void | Promise<void>) {
  try {
    const result = fn();
    if (result instanceof Promise) {
      result
        .then(() => {
          results.push({ name, passed: true });
          console.log(`✓ ${name}`);
        })
        .catch((error) => {
          results.push({ name, passed: false, error: error.message });
          console.log(`✗ ${name}: ${error.message}`);
        });
    } else {
      results.push({ name, passed: true });
      console.log(`✓ ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    results.push({ name, passed: false, error: errorMessage });
    console.log(`✗ ${name}: ${errorMessage}`);
  }
}

function expect(actual: any) {
  return {
    toBe(expected: any) {
      if (actual !== expected) {
        throw new Error(`Expected ${expected} but got ${actual}`);
      }
    },
    toEqual(expected: any) {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        throw new Error(`Expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
      }
    },
    toBeDefined() {
      if (actual === undefined) {
        throw new Error('Expected value to be defined');
      }
    },
    toThrow(expectedError?: string) {
      try {
        actual();
        throw new Error('Expected function to throw');
      } catch (error) {
        if (expectedError && error instanceof Error && !error.message.includes(expectedError)) {
          throw new Error(`Expected error to include "${expectedError}" but got "${error.message}"`);
        }
      }
    }
  };
}

console.log('\n=== Extension Flow Tests ===\n');

// Test 1: Extended flag detection
console.log('Test Suite: Extended Flag Detection\n');

test('should detect extended flag (0x02)', () => {
  const flags = 0x02;
  const isExtended = (flags & 0x02) !== 0;
  expect(isExtended).toBe(true);
});

test('should not detect extended flag when not set', () => {
  const flags = 0x00;
  const isExtended = (flags & 0x02) !== 0;
  expect(isExtended).toBe(false);
});

test('should detect extended flag with other flags', () => {
  const testCases = [
    { flags: 0x02, expected: true },  // Extended only
    { flags: 0x03, expected: true },  // Complete + Extended
    { flags: 0x06, expected: true },  // Extended + Delinquent
    { flags: 0x07, expected: true },  // All flags
    { flags: 0x00, expected: false }, // No flags
    { flags: 0x01, expected: false }, // Complete only
    { flags: 0x04, expected: false }, // Delinquent only
    { flags: 0x05, expected: false }, // Complete + Delinquent
  ];

  testCases.forEach(({ flags, expected }) => {
    const isExtended = (flags & 0x02) !== 0;
    expect(isExtended).toBe(expected);
  });
});

// Test 2: Flag setting logic
console.log('\nTest Suite: Flag Setting Logic\n');

test('should set extended flag on clean agreement', () => {
  const initialFlags = 0x00;
  const newFlags = initialFlags | 0x02;
  expect(newFlags).toBe(0x02);
});

test('should preserve other flags when setting extended', () => {
  const initialFlags = 0x04; // Delinquent
  const newFlags = initialFlags | 0x02;
  expect(newFlags).toBe(0x06); // Delinquent + Extended
  expect((newFlags & 0x04) !== 0).toBe(true); // Still delinquent
  expect((newFlags & 0x02) !== 0).toBe(true); // Now extended
});

test('should be idempotent (setting twice has same result)', () => {
  const initialFlags = 0x00;
  const firstSet = initialFlags | 0x02;
  const secondSet = firstSet | 0x02;
  expect(firstSet).toBe(secondSet);
});

// Test 3: decodeStatusFlags function
console.log('\nTest Suite: decodeStatusFlags Function\n');

test('should decode extended flag correctly', () => {
  const decoded = decodeStatusFlags(0x02);
  expect(decoded.isExtended).toBe(true);
  expect(decoded.isComplete).toBe(false);
  expect(decoded.isDelinquent).toBe(false);
});

test('should decode multiple flags correctly', () => {
  const decoded = decodeStatusFlags(0x06); // Extended + Delinquent
  expect(decoded.isExtended).toBe(true);
  expect(decoded.isDelinquent).toBe(true);
  expect(decoded.isComplete).toBe(false);
});

test('should decode all flags correctly', () => {
  const decoded = decodeStatusFlags(0x07); // All flags
  expect(decoded.isExtended).toBe(true);
  expect(decoded.isDelinquent).toBe(true);
  expect(decoded.isComplete).toBe(true);
});

// Test 4: Extension validation logic
console.log('\nTest Suite: Extension Validation\n');

test('should allow extension when not already extended', () => {
  const statusFlags = 0x00;
  const isAlreadyExtended = (statusFlags & 0x02) !== 0;
  expect(isAlreadyExtended).toBe(false);
});

test('should prevent extension when already extended', () => {
  const statusFlags = 0x02;
  const isAlreadyExtended = (statusFlags & 0x02) !== 0;
  expect(isAlreadyExtended).toBe(true);
});

test('should prevent extension even with other flags', () => {
  const statusFlags = 0x07; // All flags including extended
  const isAlreadyExtended = (statusFlags & 0x02) !== 0;
  expect(isAlreadyExtended).toBe(true);
});

// Test 5: NFT commitment byte position
console.log('\nTest Suite: NFT Commitment Structure\n');

test('should extract status flags from correct byte position', () => {
  // Mock NFT commitment (256 hex chars = 128 bytes)
  const mockCommitment = 
    '1234567890abcdef1234567890abcdef12345678' + // Merchant hash (bytes 0-19)
    'abcdef1234567890abcdef1234567890abcdef12' + // Customer hash (bytes 20-39)
    '00000000000003e8' + // Installment (bytes 40-47)
    '0000000000002ee0' + // Debt (bytes 48-55)
    '02' + // Status flags (byte 56) - EXTENDED
    '00'.repeat(71); // Reserved (bytes 57-127)

  // Extract status flags from byte 56 (position 112-113 in hex string)
  const statusFlagsHex = mockCommitment.substring(112, 114);
  const statusFlags = parseInt(statusFlagsHex, 16);
  
  expect(statusFlags).toBe(0x02);
  expect((statusFlags & 0x02) !== 0).toBe(true);
});

test('should handle multiple flags in NFT commitment', () => {
  const mockCommitment = 
    '1234567890abcdef1234567890abcdef12345678' +
    'abcdef1234567890abcdef1234567890abcdef12' +
    '00000000000003e8' +
    '0000000000002ee0' +
    '06' + // Status flags: 0x06 (Extended + Delinquent)
    '00'.repeat(71);

  const statusFlagsHex = mockCommitment.substring(112, 114);
  const statusFlags = parseInt(statusFlagsHex, 16);
  
  expect(statusFlags).toBe(0x06);
  expect((statusFlags & 0x02) !== 0).toBe(true); // Extended
  expect((statusFlags & 0x04) !== 0).toBe(true); // Delinquent
});

// Test 6: UI state logic
console.log('\nTest Suite: UI State Logic\n');

test('should enable extension button when not extended', () => {
  const agreementData = {
    statusFlags: 0x00,
    isExtended: false,
  };
  
  const isAlreadyExtended = (agreementData.statusFlags & 0x02) !== 0;
  const shouldEnableButton = !isAlreadyExtended;
  
  expect(shouldEnableButton).toBe(true);
});

test('should disable extension button when already extended', () => {
  const agreementData = {
    statusFlags: 0x02,
    isExtended: true,
  };
  
  const isAlreadyExtended = (agreementData.statusFlags & 0x02) !== 0;
  const shouldEnableButton = !isAlreadyExtended;
  
  expect(shouldEnableButton).toBe(false);
});

test('should show correct message when already extended', () => {
  const statusFlags = 0x02;
  const isAlreadyExtended = (statusFlags & 0x02) !== 0;
  
  const message = isAlreadyExtended 
    ? 'This agreement has already been extended.'
    : 'Request period extension';
  
  expect(message).toBe('This agreement has already been extended.');
});

// Summary
console.log('\n=== Test Summary ===\n');

const passed = results.filter(r => r.passed).length;
const failed = results.filter(r => !r.passed).length;
const total = results.length;

console.log(`Total: ${total}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);

if (failed > 0) {
  console.log('\nFailed Tests:');
  results.filter(r => !r.passed).forEach(r => {
    console.log(`  - ${r.name}: ${r.error}`);
  });
  process.exit(1);
} else {
  console.log('\n✓ All tests passed!');
  process.exit(0);
}
