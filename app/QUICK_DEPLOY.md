# 🚀 Quick Deploy Guide - 5 Minutes to Production

Get your Breaze dApp live in 5 minutes with Vercel.

## Prerequisites (2 minutes)

### 1. Get WalletConnect Project ID
- Go to https://cloud.walletconnect.com
- Sign up / Log in
- Click "Create Project"
- Copy your Project ID

### 2. Push to GitHub
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

## Deploy to Vercel (3 minutes)

### Step 1: Import Project
1. Go to https://vercel.com
2. Sign in with GitHub
3. Click "Add New Project"
4. Select your repository
5. Click "Import"

### Step 2: Configure
**Root Directory**: `app`

**Environment Variables** (click "Add"):
```
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID = your_project_id_here
NEXT_PUBLIC_NETWORK = chipnet
NEXT_PUBLIC_CONTRACT_ADDRESS = bchtest:p0mvhpjr6l6xhh2795ud9xrmllmnpvczcau6pwe87grmp2mzk74dx02pmc02m
```

### Step 3: Deploy
Click "Deploy" button

Wait 1-2 minutes for build to complete.

## Test Your Deployment

1. **Open Production URL**
   - Vercel provides URL like: `https://your-app.vercel.app`

2. **Connect Wallet**
   - Click "Connect Wallet"
   - Scan QR with Paytaca or compatible wallet
   - Verify address shows in header

3. **Create Test Agreement**
   - Go to "Create Agreement"
   - Fill in test addresses
   - Sign transaction
   - Verify on Chipnet explorer

4. **Process Payment**
   - Go to "Agreement Details"
   - Enter contract address
   - Click "Process Payment"
   - Sign and verify

## ✅ Done!

Your dApp is now live on Chipnet.

## Next Steps

- Share URL with testers
- Monitor transactions on https://chipnet.imaginary.cash
- Collect feedback
- Iterate and improve

## Need Help?

- **Full Guide**: See `DEPLOYMENT.md`
- **Checklist**: See `DEPLOYMENT_CHECKLIST.md`
- **Troubleshooting**: Check Vercel deployment logs

---

**Deployment Time**: ~5 minutes  
**Cost**: Free (Vercel hobby plan)  
**Status**: Production Ready ✅
