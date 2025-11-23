@echo off
REM Breaze dApp - Vercel Deployment Script (Windows)
REM This script helps deploy the Breaze dApp to Vercel

echo.
echo 🚀 Breaze dApp Deployment to Vercel
echo ====================================
echo.

REM Check if Vercel CLI is installed
where vercel >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Vercel CLI not found. Installing...
    npm install -g vercel
)

REM Check if we're in the app directory
if not exist "package.json" (
    echo ❌ Error: package.json not found. Please run this script from the app directory.
    exit /b 1
)

REM Check for required environment variables
echo 📋 Checking environment variables...
if "%NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID%"=="" (
    echo ⚠️  Warning: NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID not set
    echo    You'll need to configure this in Vercel dashboard
)

if "%NEXT_PUBLIC_CONTRACT_ADDRESS%"=="" (
    echo ⚠️  Warning: NEXT_PUBLIC_CONTRACT_ADDRESS not set
    echo    You'll need to configure this in Vercel dashboard
)

echo.
echo 🔨 Building application locally first...
call npm run build

if %ERRORLEVEL% EQU 0 (
    echo ✅ Local build successful
) else (
    echo ❌ Local build failed. Please fix errors before deploying.
    exit /b 1
)

echo.
echo 📦 Deploying to Vercel...
echo.

REM Deploy to Vercel
call vercel --prod

echo.
echo ✅ Deployment complete!
echo.
echo 📝 Next steps:
echo 1. Configure environment variables in Vercel dashboard:
echo    - NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID
echo    - NEXT_PUBLIC_NETWORK=chipnet
echo    - NEXT_PUBLIC_CONTRACT_ADDRESS
echo.
echo 2. Test the deployment:
echo    - Connect wallet
echo    - Create agreement
echo    - Process payment
echo.
echo 3. Monitor deployment at: https://vercel.com/dashboard
echo.
