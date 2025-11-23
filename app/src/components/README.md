# Shared UI Components

This directory contains reusable UI components for the Breaze dApp.

## Components

### TransactionStatus

Displays the status of a blockchain transaction with appropriate visual feedback.

**Usage:**
```tsx
import { TransactionStatus } from '@/components';

<TransactionStatus
  txHash="abc123..."
  status="pending" // 'idle' | 'pending' | 'confirmed' | 'failed'
  error="Optional error message"
/>
```

**Features:**
- Pending state with animated spinner
- Confirmed state with checkmark
- Failed state with error message
- Links to Chipnet explorer for transaction details

---

### AddressDisplay

Displays a Bitcoin Cash address with truncation and copy-to-clipboard functionality.

**Usage:**
```tsx
import { AddressDisplay } from '@/components';

<AddressDisplay
  address="bitcoincash:qz..."
  showCopy={true}
  truncateLength={8}
/>
```

**Features:**
- Automatic address truncation
- Copy to clipboard button
- Hover to show full address
- Click to toggle full/truncated view

---

### ErrorBoundary

React error boundary component that catches JavaScript errors in child components.

**Usage:**
```tsx
import { ErrorBoundary } from '@/components';

<ErrorBoundary fallback={<CustomErrorUI />}>
  <YourComponent />
</ErrorBoundary>
```

**Features:**
- Catches and displays errors gracefully
- Shows error details in collapsible section
- Provides "Try Again" and "Reload Page" buttons
- Logs errors to console for debugging

---

### ErrorMessage

Displays inline error messages with appropriate styling based on error type.

**Usage:**
```tsx
import { ErrorMessage } from '@/components';

<ErrorMessage
  error={error}
  onDismiss={() => setError(null)}
  showRetry={true}
  onRetry={handleRetry}
/>
```

**Features:**
- Automatic error type detection (wallet, validation, transaction, network)
- Color-coded styling based on error type
- Optional dismiss button
- Optional retry button

---

### LoadingSpinner

Animated loading spinner with optional message.

**Usage:**
```tsx
import { LoadingSpinner } from '@/components';

<LoadingSpinner
  size="medium" // 'small' | 'medium' | 'large'
  color="#0ac18e"
  message="Loading..."
/>
```

**Features:**
- Three size options
- Customizable color
- Optional loading message
- Smooth animation

---

## Error Handling Utilities

### Error Types and Messages

Located in `lib/errors.ts`:

```tsx
import { AppError, ErrorType, getErrorMessage } from '@/lib/errors';

// Create typed errors
throw new AppError(ErrorType.WALLET_NOT_CONNECTED);

// Get user-friendly error messages
const message = getErrorMessage(error);

// Check error types
if (isWalletError(error)) { /* ... */ }
if (isValidationError(error)) { /* ... */ }
if (isTransactionError(error)) { /* ... */ }
if (isNetworkError(error)) { /* ... */ }
```

**Available Error Types:**
- `WALLET_NOT_CONNECTED`
- `WALLET_CONNECTION_FAILED`
- `WALLET_DISCONNECTION_FAILED`
- `INVALID_ADDRESS`
- `INVALID_AMOUNT`
- `INSUFFICIENT_BALANCE`
- `TRANSACTION_FAILED`
- `TRANSACTION_REJECTED`
- `NETWORK_ERROR`
- `CONTRACT_NOT_FOUND`
- `INVALID_NFT_COMMITMENT`
- `VALIDATION_ERROR`
- `UNKNOWN_ERROR`

---

## Integration Examples

### Form with Error Handling

```tsx
'use client';

import { useState } from 'react';
import { ErrorMessage, LoadingSpinner } from '@/components';
import { AppError, ErrorType } from '@/lib/errors';

export default function MyForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError(null);
      // Your logic here
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {loading && <LoadingSpinner message="Processing..." />}
      {error && (
        <ErrorMessage
          error={error}
          onDismiss={() => setError(null)}
          showRetry={true}
          onRetry={handleSubmit}
        />
      )}
      {/* Form fields */}
    </div>
  );
}
```

### Transaction Flow

```tsx
'use client';

import { useState } from 'react';
import { TransactionStatus, ErrorMessage } from '@/components';
import type { TransactionStatusType } from '@/components';

export default function TransactionComponent() {
  const [txHash, setTxHash] = useState<string | null>(null);
  const [status, setStatus] = useState<TransactionStatusType>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleTransaction = async () => {
    try {
      setStatus('pending');
      const result = await sendTransaction();
      setTxHash(result.txid);
      setStatus('confirmed');
    } catch (err) {
      setStatus('failed');
      setError(err instanceof Error ? err.message : 'Transaction failed');
    }
  };

  return (
    <div>
      <button onClick={handleTransaction}>Send Transaction</button>
      <TransactionStatus txHash={txHash} status={status} error={error} />
    </div>
  );
}
```

---

## Styling

All components use inline styles for consistency and to avoid CSS conflicts. The color scheme follows the Breaze brand:

- Primary: `#0ac18e` (green)
- Error: `#c62828` (red)
- Warning: `#e65100` (orange)
- Info: `#1565c0` (blue)
- Success: `#2e7d32` (green)

Components are designed to be responsive and accessible, with:
- Minimum touch target size of 44x44px
- Proper ARIA labels
- Keyboard navigation support
- Screen reader compatibility
