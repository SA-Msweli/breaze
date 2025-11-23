#!/bin/bash

# Breaze dApp - Vercel Deployment Script
# This script helps deploy the Breaze dApp to Vercel

set -e

echo "🚀 Breaze dApp Deployment to Vercel"
echo "===================================="
echo ""

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI not found. Installing..."
    npm install -g vercel
fi

# Check if we're in the app directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the app directory."
    exit 1
fi

# Check for required environment variables
echo "📋 Checking environment variables..."
if [ -z "$NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID" ]; then
    echo "⚠️  Warning: NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID not set"
    echo "   You'll need to configure this in Vercel dashboard"
fi

if [ -z "$NEXT_PUBLIC_CONTRACT_ADDRESS" ]; then
    echo "⚠️  Warning: NEXT_PUBLIC_CONTRACT_ADDRESS not set"
    echo "   You'll need to configure this in Vercel dashboard"
fi

echo ""
echo "🔨 Building application locally first..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Local build successful"
else
    echo "❌ Local build failed. Please fix errors before deploying."
    exit 1
fi

echo ""
echo "📦 Deploying to Vercel..."
echo ""

# Deploy to Vercel
vercel --prod

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📝 Next steps:"
echo "1. Configure environment variables in Vercel dashboard:"
echo "   - NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID"
echo "   - NEXT_PUBLIC_NETWORK=chipnet"
echo "   - NEXT_PUBLIC_CONTRACT_ADDRESS"
echo ""
echo "2. Test the deployment:"
echo "   - Connect wallet"
echo "   - Create agreement"
echo "   - Process payment"
echo ""
echo "3. Monitor deployment at: https://vercel.com/dashboard"
echo ""
