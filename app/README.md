# Breaze dApp - Starter Structure

This is the frontend starter for the **Breaze BNPL** (Buy-Now-Pay-Later) platform on Bitcoin Cash.

## Getting Started

### Install Dependencies

```bash
npm install
```

### Development

```bash
# From root directory
npm run dev:app

# Or from app directory
npm run dev
```

Starts the development server at `http://localhost:3000`

### Build

```bash
npm run build
npm start
```

## Architecture

### Core Modules

- **`lib/walletConnect.ts`** - WalletConnect integration for signing transactions
- **`lib/installmentContract.ts`** - Contract interaction helpers
- **`context/WalletContext.tsx`** - React context for wallet state management
- **`components/`** - Reusable React components

### WalletConnect Integration

The dApp uses the BCH WalletConnect standard (`wc2-bch-bcr`) to:

1. **Connect wallets** - Users scan QR code or use deeplink
2. **Request signatures** - Using `bch_signTransaction` interface
3. **Get addresses** - Using `bch_getAddresses` interface
4. **Broadcast transactions** - Wallet handles broadcasting

### Smart Contract Integration

The app interacts with the `BreazeInstallmentPayment` contract via:

- `createInstallmentAgreement()` - Create a new BNPL agreement
- `processInstallmentPayment()` - Process an installment payment
- `getContractBalance()` - Check contract balance

## Environment Variables

Create a `.env.local` file:

```
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_CONTRACT_ARTIFACT=path_to_contract_artifact
NEXT_PUBLIC_NETWORK=chipnet
```

Get a WalletConnect Project ID at https://cloud.walletconnect.com

## File Structure

```
app/
├── src/
│   ├── lib/                    # Core utilities
│   │   ├── walletConnect.ts    # WC integration
│   │   └── installmentContract.ts # Contract helpers
│   ├── context/                # React contexts
│   │   └── WalletContext.tsx   # Wallet state
│   ├── components/             # React components
│   │   ├── WalletConnect.tsx   # Connect button
│   │   ├── AgreementForm.tsx   # Create agreement
│   │   └── PaymentForm.tsx     # Process payment
│   └── pages/                  # Next.js pages
│       ├── _app.tsx            # Root layout
│       ├── index.tsx           # Home page
│       ├── dashboard.tsx       # User dashboard
│       └── api/                # API routes
├── public/                     # Static assets
├── next.config.js              # Next.js config
└── tsconfig.json               # TypeScript config
```

## Key Components to Build

1. **WalletConnectButton** - Display connection status and toggle
2. **AgreementForm** - Create new BNPL agreement
3. **PaymentForm** - Make installment payment
4. **Dashboard** - View active agreements and payment history
5. **TransactionStatus** - Display transaction confirmation/error

## Reference Implementation

For a complete example, see the **Hodl Vault** dapp:
https://github.com/mr-zwets/bch-hodl-dapp

## Deployment

The application is ready for deployment to production hosting platforms.

### Quick Deploy to Vercel

1. Get WalletConnect Project ID at https://cloud.walletconnect.com
2. Push code to GitHub
3. Import to Vercel at https://vercel.com
4. Set environment variables (see `.env.example`)
5. Deploy!

See `DEPLOYMENT.md` for comprehensive deployment guide.

### Deployment Files

- `DEPLOYMENT.md` - Full deployment guide
- `DEPLOYMENT_CHECKLIST.md` - Step-by-step checklist
- `DEPLOYMENT_SUMMARY.md` - Quick reference
- `deploy-vercel.sh` / `deploy-vercel.bat` - Deployment scripts

## Production Status

✅ All features implemented and tested  
✅ Build verified successful  
✅ Ready for Chipnet deployment  
✅ Documentation complete
