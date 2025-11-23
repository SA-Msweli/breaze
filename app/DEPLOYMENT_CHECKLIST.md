# Breaze dApp Deployment Checklist

Use this checklist to ensure a smooth deployment process.

## Pre-Deployment

### Code Preparation
- [ ] All features implemented and tested locally
- [ ] Code committed to Git repository
- [ ] Repository pushed to GitHub/GitLab/Bitbucket
- [ ] `.env.local` not committed (in .gitignore)
- [ ] All dependencies listed in package.json
- [ ] Build succeeds locally: `npm run build`
- [ ] No TypeScript errors: `npm run lint`

### Configuration
- [ ] WalletConnect Project ID obtained from https://cloud.walletconnect.com
- [ ] Contract deployed to Chipnet
- [ ] Contract address documented
- [ ] Contract artifact JSON available
- [ ] Environment variables documented

### Testing
- [ ] Wallet connection tested locally
- [ ] Agreement creation tested locally
- [ ] Payment processing tested locally
- [ ] Agreement lookup tested locally
- [ ] Mobile responsive design verified
- [ ] Error handling tested

## Deployment Setup

### Platform Selection
- [ ] Hosting platform chosen (Vercel/Netlify/Self-hosted)
- [ ] Account created on hosting platform
- [ ] Repository connected to hosting platform

### Environment Configuration
- [ ] `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` set
- [ ] `NEXT_PUBLIC_NETWORK` set to `chipnet`
- [ ] `NEXT_PUBLIC_CONTRACT_ADDRESS` set to deployed contract
- [ ] Optional variables configured if needed

### Build Configuration
- [ ] Root directory set to `app`
- [ ] Build command: `npm run build`
- [ ] Install command: `npm install`
- [ ] Output directory: `.next`
- [ ] Framework preset: Next.js

## Deployment

### Initial Deployment
- [ ] Deployment triggered
- [ ] Build logs reviewed for errors
- [ ] Build completed successfully
- [ ] Production URL obtained
- [ ] SSL certificate provisioned (HTTPS enabled)

### Custom Domain (Optional)
- [ ] Custom domain purchased
- [ ] DNS records configured
- [ ] Domain added to hosting platform
- [ ] SSL certificate issued for custom domain
- [ ] Domain resolves correctly

## Post-Deployment Testing

### Basic Functionality
- [ ] Production URL accessible
- [ ] Home page loads correctly
- [ ] Navigation works between pages
- [ ] Responsive design works on mobile
- [ ] No console errors in browser

### Wallet Integration
- [ ] "Connect Wallet" button visible
- [ ] WalletConnect QR code displays
- [ ] Wallet connection succeeds
- [ ] Connected address displays in header
- [ ] Disconnect functionality works
- [ ] Mobile deeplinks work (test on mobile device)

### Agreement Creation
- [ ] Create Agreement page accessible
- [ ] Form validation works
- [ ] Invalid inputs show error messages
- [ ] Valid form submission works
- [ ] Transaction signing prompt appears in wallet
- [ ] Transaction broadcasts to Chipnet
- [ ] Transaction confirms on blockchain
- [ ] Contract UTXO created
- [ ] Success message displays with contract address

### Agreement Lookup
- [ ] Agreement Details page accessible
- [ ] Contract address input works
- [ ] Valid address lookup succeeds
- [ ] Agreement details display correctly:
  - [ ] Merchant address correct
  - [ ] Customer address correct
  - [ ] Installment amount correct
  - [ ] Remaining debt correct
  - [ ] Status flags correct
- [ ] Payment schedule displays
- [ ] Status badges show correctly

### Payment Processing
- [ ] "Process Payment" button visible
- [ ] Button disabled when appropriate (complete, insufficient debt)
- [ ] Payment transaction signing works
- [ ] Transaction broadcasts successfully
- [ ] Transaction confirms on blockchain
- [ ] Merchant receives payment (verify on explorer)
- [ ] State UTXO updates with new NFT commitment
- [ ] UI updates with new remaining debt
- [ ] Status flags update correctly

### Late Charge (Merchant Only)
- [ ] Late charge form visible to merchant
- [ ] Form hidden for non-merchant users
- [ ] Late charge amount input works
- [ ] Transaction signing works
- [ ] Delinquent flag sets correctly
- [ ] Remaining debt increases

### Period Extension
- [ ] Extension button visible
- [ ] Button disabled if already extended
- [ ] Dual signature flow works
- [ ] Extended flag sets correctly
- [ ] Cannot extend twice

### Error Handling
- [ ] Invalid address shows error
- [ ] Insufficient balance shows error
- [ ] Network timeout shows error
- [ ] User rejection shows appropriate message
- [ ] All errors user-friendly (no technical jargon)

### Mobile Testing
- [ ] Test on iOS Safari
- [ ] Test on Android Chrome
- [ ] Touch targets adequate size
- [ ] Forms work with mobile keyboard
- [ ] Deeplinks open wallet app
- [ ] Layout responsive in portrait
- [ ] Layout responsive in landscape

### Performance
- [ ] Page load time acceptable (< 3 seconds)
- [ ] Blockchain queries complete reasonably
- [ ] No memory leaks (test extended usage)
- [ ] Images optimized
- [ ] No unnecessary re-renders

## Monitoring Setup

### Application Monitoring
- [ ] Deployment logs accessible
- [ ] Error tracking configured (optional)
- [ ] Analytics configured (optional)
- [ ] Performance monitoring enabled

### Blockchain Monitoring
- [ ] Contract address bookmarked in explorer
- [ ] Transaction monitoring setup
- [ ] Alert system for contract activity (optional)

## Documentation

### User Documentation
- [ ] README updated with production URL
- [ ] User guide created (optional)
- [ ] FAQ documented (optional)
- [ ] Support contact information provided

### Developer Documentation
- [ ] Deployment process documented
- [ ] Environment variables documented
- [ ] Troubleshooting guide created
- [ ] Rollback procedure documented

## Security Review

### Code Security
- [ ] No private keys in code
- [ ] No sensitive data in repository
- [ ] Environment variables properly secured
- [ ] Input validation on all forms
- [ ] XSS protection implemented
- [ ] CSRF protection (if applicable)

### Infrastructure Security
- [ ] HTTPS enabled (required for WalletConnect)
- [ ] SSL certificate valid
- [ ] Security headers configured
- [ ] CORS properly configured
- [ ] Rate limiting implemented (if applicable)

### Dependency Security
- [ ] `npm audit` run and issues resolved
- [ ] Dependencies up to date
- [ ] No known vulnerabilities

## Compliance

### Legal
- [ ] Terms of service created (if required)
- [ ] Privacy policy created (if required)
- [ ] Cookie consent implemented (if required)
- [ ] Regulatory compliance verified

### Accessibility
- [ ] WCAG 2.1 AA compliance checked
- [ ] Keyboard navigation works
- [ ] Screen reader compatibility tested
- [ ] Color contrast adequate

## Mainnet Preparation (Future)

### Pre-Mainnet
- [ ] Extensive testing on Chipnet completed
- [ ] Security audit performed (recommended)
- [ ] User acceptance testing completed
- [ ] Documentation finalized
- [ ] Support system ready

### Mainnet Deployment
- [ ] Contract deployed to mainnet
- [ ] Environment variables updated for mainnet
- [ ] Separate production deployment for mainnet
- [ ] Small test transactions performed
- [ ] Monitoring active

### Post-Mainnet
- [ ] Initial transactions monitored closely
- [ ] User feedback collected
- [ ] Issues addressed promptly
- [ ] Performance optimized based on usage

## Rollback Plan

### Rollback Triggers
- [ ] Critical bug discovered
- [ ] Security vulnerability found
- [ ] Performance degradation
- [ ] User-reported issues

### Rollback Procedure
- [ ] Previous deployment identified
- [ ] Rollback executed
- [ ] Users notified (if necessary)
- [ ] Issue documented
- [ ] Fix planned and scheduled

## Sign-Off

### Development Team
- [ ] Lead developer approval
- [ ] Code review completed
- [ ] Testing completed

### Stakeholders
- [ ] Product owner approval
- [ ] Security review approval (if applicable)
- [ ] Legal review approval (if applicable)

---

**Deployment Date**: _______________
**Deployed By**: _______________
**Production URL**: _______________
**Contract Address**: _______________
**Version**: _______________

## Notes

_Add any deployment-specific notes, issues encountered, or special configurations here:_

---

**Last Updated**: November 23, 2025
