# 🚀 Fly.io Deployment Guide - $60 Trading Bot

## Prerequisites

### 1. Install Fly CLI
```powershell
# Windows (PowerShell as Administrator)
powershell -Command "iwr https://fly.io/install.ps1 -useb | iex"

# Or download from: https://fly.io/docs/hands-on/install-flyctl/
```

### 2. Create Fly.io Account
```bash
flyctl auth signup
# Or if you have an account:
flyctl auth login
```

## 🎯 Quick Deploy (Windows)

### Step 1: Ensure Your API Keys are in .env
```bash
# Check your .env file has these:
cat .env | findstr "OPENAI_API_KEY COINBASE"
```

Your .env should have:
- `OPENAI_API_KEY=sk-...`
- `COINBASE_API_KEY=...`
- `COINBASE_SECRET=...`
- `COINBASE_PASSPHRASE=...`

### Step 2: Deploy to Fly.io
```powershell
# From the autonomous-trading-system directory
cd autonomous-trading-system

# Run deployment script (Windows)
powershell .\scripts\deploy-fly.ps1
```

Or manually:

```bash
# Create app
flyctl apps create crypto-trading-bot

# Set secrets from .env
flyctl secrets set OPENAI_API_KEY="your-key-here" --app crypto-trading-bot
flyctl secrets set COINBASE_API_KEY="your-key-here" --app crypto-trading-bot
flyctl secrets set COINBASE_SECRET="your-secret-here" --app crypto-trading-bot
flyctl secrets set COINBASE_PASSPHRASE="your-passphrase" --app crypto-trading-bot

# Deploy
flyctl deploy --app crypto-trading-bot
```

## 📊 Access Your Live Bot

Once deployed, access your bot at:

- **Trading Dashboard**: https://crypto-trading-bot.fly.dev:3001
- **Health Check**: https://crypto-trading-bot.fly.dev/api/health
- **Live Logs**: `flyctl logs --app crypto-trading-bot`

## 💰 Your $60 Configuration

The bot is configured with:
- **Capital**: $60 (your full balance)
- **Max Position**: $6 (10% of capital)
- **Stop Loss**: 1% per trade (max $0.60 loss per trade)
- **Daily Loss Limit**: $1.80 (3% of capital)
- **Trading Pair**: BTC/USDT only
- **Min Order Size**: $5

## 🔍 Monitoring Commands

```bash
# View live logs
flyctl logs --app crypto-trading-bot

# Check app status
flyctl status --app crypto-trading-bot

# SSH into container (emergency)
flyctl ssh console --app crypto-trading-bot

# Scale resources
flyctl scale vm shared-cpu-1x --app crypto-trading-bot

# Stop trading (emergency)
flyctl apps restart --app crypto-trading-bot
```

## 🚨 Emergency Stop

If you need to stop trading immediately:

```bash
# Stop the app
flyctl apps stop crypto-trading-bot

# Or destroy completely (removes app)
flyctl apps destroy crypto-trading-bot
```

## 📈 What to Expect

### First Hour
- Bot will analyze market conditions
- May not trade immediately (waiting for high confidence signals)
- Monitor the dashboard for system health

### First 24 Hours
- Expect 1-5 small trades
- Each position will be $5-6
- Tight stop losses will limit risk

### Success Metrics
- ✅ No system crashes
- ✅ Stop losses trigger correctly
- ✅ Stays within risk limits
- ✅ Break-even or small profit

## ⚠️ Important Warnings

1. **This is REAL MONEY** - Your $60 is at risk
2. **Monitor closely** for the first 2 hours
3. **Check dashboard** regularly: https://crypto-trading-bot.fly.dev:3001
4. **Daily loss limit** is $1.80 - bot stops if exceeded
5. **Circuit breaker** activates after 3 consecutive losses

## 🔧 Troubleshooting

### Deployment Fails
```bash
# Check logs
flyctl logs --app crypto-trading-bot

# Verify secrets are set
flyctl secrets list --app crypto-trading-bot

# Check app status
flyctl status --app crypto-trading-bot
```

### Bot Not Trading
- Check confidence threshold (set to 80%)
- Verify API keys are correct
- Check market volatility (may be waiting for better conditions)

### Can't Access Dashboard
```bash
# Check if app is running
flyctl status --app crypto-trading-bot

# Restart app
flyctl apps restart crypto-trading-bot
```

## 📞 Support

- **Logs**: `flyctl logs --app crypto-trading-bot`
- **Dashboard**: https://crypto-trading-bot.fly.dev:3001
- **Fly.io Status**: https://status.fly.io/

## ✅ Ready to Deploy?

Your bot is configured for safe trading with $60. Run:

```powershell
powershell .\scripts\deploy-fly.ps1
```

The system will:
1. Create your Fly.io app
2. Set your API keys as secrets
3. Deploy the trading bot
4. Start monitoring and trading
5. Be accessible at your dashboard URL

Good luck! Remember to monitor closely. 🚀