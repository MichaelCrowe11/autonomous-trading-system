# Deploy to Fly.io PowerShell Script for Windows
Write-Host "🚀 Deploying Autonomous Trading System to Fly.io" -ForegroundColor Green

# Check if fly CLI is installed
try {
    flyctl version | Out-Null
} catch {
    Write-Host "❌ Fly CLI not installed" -ForegroundColor Red
    Write-Host "Install it from: https://fly.io/docs/hands-on/install-flyctl/" -ForegroundColor Yellow
    exit 1
}

# Check if logged in to Fly
try {
    flyctl auth whoami | Out-Null
} catch {
    Write-Host "⚠️  Not logged in to Fly.io" -ForegroundColor Yellow
    flyctl auth login
}

# Create app if it doesn't exist
$apps = flyctl apps list
if ($apps -notmatch "crypto-trading-bot") {
    Write-Host "Creating new Fly app..." -ForegroundColor Yellow
    flyctl apps create crypto-trading-bot --org personal
}

# Set secrets from .env file
Write-Host "Setting environment secrets..." -ForegroundColor Yellow
if (Test-Path .env) {
    Get-Content .env | ForEach-Object {
        if ($_ -match '^([^#][^=]+)=(.+)$') {
            $key = $matches[1].Trim()
            $value = $matches[2].Trim('"')

            Write-Host "Setting $key..." -ForegroundColor Cyan
            $value | flyctl secrets set "${key}=-" --app crypto-trading-bot
        }
    }
} else {
    Write-Host "❌ .env file not found" -ForegroundColor Red
    Write-Host "Please create .env file with your API keys" -ForegroundColor Yellow
    exit 1
}

# Deploy the application
Write-Host "🚀 Deploying application..." -ForegroundColor Green
flyctl deploy --app crypto-trading-bot

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Deployment successful!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🌐 Your trading bot is now live at:" -ForegroundColor Cyan
    flyctl info --app crypto-trading-bot | Select-String "Hostname"
    Write-Host ""
    Write-Host "📊 Monitoring dashboard: https://crypto-trading-bot.fly.dev:3001" -ForegroundColor Cyan
    Write-Host "🔍 View logs: flyctl logs --app crypto-trading-bot" -ForegroundColor Yellow
    Write-Host "📈 Check status: flyctl status --app crypto-trading-bot" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "⚠️  IMPORTANT: Your bot is now trading with REAL MONEY ($60)" -ForegroundColor Red
    Write-Host "Monitor closely at: https://crypto-trading-bot.fly.dev:3001" -ForegroundColor Yellow
} else {
    Write-Host "❌ Deployment failed" -ForegroundColor Red
    Write-Host "Check logs with: flyctl logs --app crypto-trading-bot" -ForegroundColor Yellow
    exit 1
}