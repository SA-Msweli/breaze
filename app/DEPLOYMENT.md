# Breaze dApp Deployment Guide

This guide covers deploying the Breaze BNPL dApp to production hosting platforms.

## Prerequisites

Before deploying, ensure you have:

1. **WalletConnect Project ID**
   - Sign up at https://cloud.walletconnect.com
   - Create a new project
   - Copy your Project ID

2. **Contract Deployment**
   - BreazeInstallmentPayment contract deployed to Chipnet
   - Contract address available
   - Contract artifact JSON file

3. **Git Repository**
   - Code pushed to GitHub, GitLab, or Bitbucket
   - All changes committed

## Deployment Options

### Option 1: Vercel (Recommended)

Vercel provides the best Next.js hosting experience with automatic deployments.

#### Step 1: Install Vercel CLI (Optional)

```bash
npm install -g vercel
```

#### Step 2: Deploy via Vercel Dashboard

1. Go to https://vercel.com
2. Sign in with your GitHub/GitLab/Bitbucket account
3. Click "Add New Project"
4. Import your repository
5. Configure project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `app`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
   - **Install Command**: `npm install`

#### Step 3: Configure Environment Variables

In Vercel dashboard, go to Project Settings → Environment Variables:

**Required Variables:**

```
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id
NEXT_PUBLIC_NETWORK=chipnet
NEXT_PUBLIC_CONTRACT_ADDRESS=bchtest:p0mvhpjr6l6xhh2795ud9xrmllmnpvczcau6pwe87grmp2mzk74dx02pmc02m
```

**Optional Variables:**

```
NEXT_PUBLIC_CONTRACT_ARTIFACT=./contracts/dist/BreazeInstallmentPayment.json
NEXT_PUBLIC_ELECTRUM_HOST=chipnet.imaginary.cash
NEXT_PUBLIC_ELECTRUM_PORT=50001
NEXT_PUBLIC_EXPLORER_URL=https://chipnet.imaginary.cash
```

#### Step 4: Deploy

Click "Deploy" and Vercel will:
- Install dependencies
- Build the Next.js application
- Deploy to production
- Provide a production URL (e.g., `breaze-dapp.vercel.app`)

#### Step 5: Configure Custom Domain (Optional)

1. Go to Project Settings → Domains
2. Add your custom domain
3. Configure DNS records as instructed
4. Wait for SSL certificate provisioning

### Option 2: Netlify

#### Step 1: Deploy via Netlify Dashboard

1. Go to https://netlify.com
2. Sign in and click "Add new site"
3. Import from Git repository
4. Configure build settings:
   - **Base directory**: `app`
   - **Build command**: `npm run build`
   - **Publish directory**: `app/.next`

#### Step 2: Configure Environment Variables

In Netlify dashboard, go to Site Settings → Environment Variables:

Add the same environment variables as listed for Vercel above.

#### Step 3: Deploy

Netlify will build and deploy your application automatically.

### Option 3: Self-Hosted (VPS/Cloud)

For self-hosting on a VPS or cloud server:

#### Step 1: Build the Application

```bash
cd app
npm install
npm run build
```

#### Step 2: Set Environment Variables

Create `.env.production.local`:

```bash
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_NETWORK=chipnet
NEXT_PUBLIC_CONTRACT_ADDRESS=your_contract_address
```

#### Step 3: Start Production Server

```bash
npm start
```

The application will run on port 3000 by default.

#### Step 4: Configure Reverse Proxy (Nginx)

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### Step 5: Configure SSL with Let's Encrypt

```bash
sudo certbot --nginx -d yourdomain.com
```

#### Step 6: Setup Process Manager (PM2)

```bash
npm install -g pm2
cd app
pm2 start npm --name "breaze-dapp" -- start
pm2 save
pm2 startup
```

## Post-Deployment Testing

After deployment, test the following:

### 1. Wallet Connection

- [ ] Visit the deployed URL
- [ ] Click "Connect Wallet" button
- [ ] Scan QR code with Paytaca or compatible wallet
- [ ] Verify wallet address displays in header
- [ ] Test disconnect functionality

### 2. Create Agreement

- [ ] Navigate to Create Agreement page
- [ ] Fill in merchant address (your test address)
- [ ] Fill in customer address (another test address)
- [ ] Set installment amount (e.g., 10000 satoshis)
- [ ] Set total debt (e.g., 100000 satoshis)
- [ ] Submit form
- [ ] Sign transaction in wallet
- [ ] Verify transaction confirms on Chipnet
- [ ] Copy contract UTXO address

### 3. View Agreement

- [ ] Navigate to Agreement Details page
- [ ] Enter contract UTXO address
- [ ] Verify agreement details display correctly:
  - Merchant address matches
  - Customer address matches
  - Installment amount correct
  - Remaining debt correct
  - Status flags correct

### 4. Process Payment

- [ ] Connect as customer wallet
- [ ] Click "Process Payment" button
- [ ] Sign transaction in wallet
- [ ] Verify transaction confirms
- [ ] Verify merchant receives payment on blockchain
- [ ] Verify remaining debt decreases
- [ ] Check updated state on blockchain explorer

### 5. Mobile Testing

- [ ] Test on mobile browser
- [ ] Verify WalletConnect deeplinks work
- [ ] Test responsive layout
- [ ] Verify touch targets are adequate
- [ ] Test form inputs with mobile keyboard

### 6. Error Handling

- [ ] Test with invalid addresses
- [ ] Test with insufficient balance
- [ ] Test network timeout scenarios
- [ ] Verify user-friendly error messages

## Monitoring & Maintenance

### Application Monitoring

**Vercel:**
- Built-in analytics at Project → Analytics
- Real-time logs at Project → Deployments → [deployment] → Logs
- Performance metrics available

**Self-Hosted:**
- Use PM2 monitoring: `pm2 monit`
- Check logs: `pm2 logs breaze-dapp`
- Setup error tracking (e.g., Sentry)

### Blockchain Monitoring

Monitor contract activity:
- Chipnet Explorer: https://chipnet.imaginary.cash
- Watch contract address for transactions
- Track agreement creation and payments

### Updates & Redeployment

**Vercel/Netlify:**
- Push to main branch triggers automatic deployment
- Manual redeploy via dashboard if needed

**Self-Hosted:**
```bash
git pull origin main
cd app
npm install
npm run build
pm2 restart breaze-dapp
```

## Troubleshooting

### Build Failures

**Issue**: Build fails with module not found
- **Solution**: Ensure all dependencies in package.json
- Run `npm install` locally to verify

**Issue**: Environment variables not available
- **Solution**: Check variable names start with `NEXT_PUBLIC_`
- Verify variables set in hosting platform dashboard

### Runtime Errors

**Issue**: WalletConnect connection fails
- **Solution**: Verify Project ID is correct
- Check browser console for errors
- Ensure HTTPS is enabled (required for WalletConnect)

**Issue**: Contract interactions fail
- **Solution**: Verify contract address is correct
- Check network setting (chipnet vs mainnet)
- Verify contract artifact is accessible

**Issue**: Transactions not broadcasting
- **Solution**: Check Electrum network provider connection
- Verify wallet has sufficient balance
- Check transaction construction in browser console

### Performance Issues

**Issue**: Slow page loads
- **Solution**: Enable Next.js image optimization
- Implement code splitting
- Use dynamic imports for heavy components

**Issue**: Blockchain queries slow
- **Solution**: Implement caching for contract data
- Use loading states and skeleton screens
- Consider indexing service for faster queries

## Security Checklist

Before going to production:

- [ ] All environment variables properly configured
- [ ] No private keys or sensitive data in code
- [ ] HTTPS enabled (required for WalletConnect)
- [ ] Input validation on all forms
- [ ] Error messages don't expose sensitive info
- [ ] Rate limiting on API routes (if any)
- [ ] Content Security Policy configured
- [ ] CORS properly configured
- [ ] Dependencies up to date (npm audit)

## Mainnet Deployment

When ready for mainnet:

1. **Update Environment Variables:**
   ```
   NEXT_PUBLIC_NETWORK=mainnet
   NEXT_PUBLIC_CONTRACT_ADDRESS=bitcoincash:p... (mainnet address)
   ```

2. **Deploy New Contract:**
   - Deploy BreazeInstallmentPayment to mainnet
   - Update contract address in environment

3. **Test Thoroughly:**
   - Test with small amounts first
   - Verify all functions work correctly
   - Monitor initial transactions closely

4. **Update Documentation:**
   - Update README with mainnet info
   - Add mainnet explorer links
   - Document mainnet contract address

## Support & Resources

- **CashScript Documentation**: https://cashscript.org
- **WalletConnect Docs**: https://docs.walletconnect.com
- **Next.js Deployment**: https://nextjs.org/docs/deployment
- **Vercel Documentation**: https://vercel.com/docs
- **Bitcoin Cash Chipnet Explorer**: https://chipnet.imaginary.cash

## Rollback Procedure

If issues arise after deployment:

**Vercel/Netlify:**
1. Go to Deployments
2. Find previous working deployment
3. Click "Promote to Production"

**Self-Hosted:**
```bash
git revert HEAD
cd app
npm install
npm run build
pm2 restart breaze-dapp
```

## Continuous Integration (Optional)

Setup GitHub Actions for automated testing:

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: cd app && npm install
      - name: Build
        run: cd app && npm run build
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          working-directory: ./app
```

---

**Last Updated**: November 23, 2025
**Version**: 1.0.0
