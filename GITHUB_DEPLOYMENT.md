# GitHub Deployment Instructions 📦

## Step 1: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `autonomous-trading-system`
3. Description: "AI-powered cryptocurrency trading system with $60 capital"
4. Keep it **Private** (for security of API keys)
5. Click "Create repository"

## Step 2: Push Code to GitHub

Run these commands in your terminal:

```bash
cd autonomous-trading-system

# Add GitHub remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/autonomous-trading-system.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 3: Deploy to Railway

### A. Create Railway Account
1. Visit https://railway.app
2. Sign up with GitHub (recommended)
3. Authorize Railway to access your repositories

### B. Create New Project
1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. Choose `autonomous-trading-system` repository
4. Railway will auto-detect configuration files

### C. Set Environment Variables

In Railway dashboard, go to Variables tab and add:

**REQUIRED API KEYS:**
```
OPENAI_API_KEY = [Your OpenAI API key]
COINBASE_API_KEY = [Your Coinbase Pro API key]
COINBASE_SECRET = [Your Coinbase Pro secret]
COINBASE_PASSPHRASE = [Your Coinbase Pro passphrase]
```

**OPTIONAL ENHANCEMENTS:**
```
XAI_API_KEY = [Your XAI Grok API key if available]
BINANCE_API_KEY = [Your Binance API key if using]
BINANCE_SECRET = [Your Binance secret if using]
INFURA_ID = [Your Infura project ID for Web3]
ETHERSCAN_API_KEY = [Your Etherscan API for blockchain data]
```

### D. Deploy
1. Railway will automatically start deployment
2. Watch logs in the dashboard
3. Check health endpoint when ready

## Step 4: Verify Deployment

After deployment completes:

1. **Dashboard URL**: `https://[your-project].railway.app`
2. **Health Check**: `https://[your-project].railway.app/api/health`
3. **View Logs**: In Railway dashboard or `railway logs`

## Account Information Needed

### GitHub Account
- **Username**: [Your GitHub username]
- **Email**: [Your GitHub email]
- **Repository**: autonomous-trading-system (will be created)

### Railway Account
- **Email**: [Use same as GitHub for easy integration]
- **Plan**: Starter (free) or Developer ($5/month recommended)

### API Keys Required

#### 1. OpenAI API Key
- Get from: https://platform.openai.com/api-keys
- Required for: AI trading decisions
- Cost: ~$5-10/month estimated

#### 2. Coinbase Pro API
- Get from: https://pro.coinbase.com/profile/api
- Create API key with:
  - View permissions
  - Trading permissions
  - Transfer permissions (optional)
- Required for: Executing trades

#### 3. XAI Grok API (Optional)
- Get from: XAI platform when available
- Enhances: Market analysis

#### 4. Binance API (Optional)
- Get from: https://www.binance.com/en/my/settings/api-management
- For: Additional exchange support

## Safety Checklist ✅

Before going live, ensure:

- [ ] Test mode verified working
- [ ] API keys properly set in Railway
- [ ] $60 initial capital confirmed in Coinbase
- [ ] Emergency stop command understood: `railway down`
- [ ] Monitoring dashboard accessible
- [ ] Circuit breaker settings reviewed

## Live Production Settings

Your system will trade with:
- **Initial Capital**: $60
- **Max Drawdown**: 5% ($3.00)
- **Daily Loss Limit**: 3% ($1.80)
- **Stop Loss**: 1% per trade ($0.60)
- **Max Positions**: 3 concurrent
- **Min Confidence**: 75% for trades

## Emergency Commands

```bash
# Stop trading immediately
railway down

# View live logs
railway logs

# Check deployment status
railway status

# Restart deployment
railway restart
```

## Support

- Railway Docs: https://docs.railway.app
- GitHub Support: https://support.github.com
- Check CLAUDE.md for system documentation

---

Ready to deploy! Follow these steps and your trading system will be live. 🚀