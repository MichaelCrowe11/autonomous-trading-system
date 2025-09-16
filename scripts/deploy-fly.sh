#!/bin/bash

# Deploy to Fly.io Script
echo "🚀 Deploying Autonomous Trading System to Fly.io"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if fly CLI is installed
if ! command -v flyctl &> /dev/null; then
    echo -e "${RED}❌ Fly CLI not installed${NC}"
    echo "Install it with: curl -L https://fly.io/install.sh | sh"
    exit 1
fi

# Check if logged in to Fly
if ! flyctl auth whoami &> /dev/null; then
    echo -e "${YELLOW}⚠️  Not logged in to Fly.io${NC}"
    flyctl auth login
fi

# Create app if it doesn't exist
if ! flyctl apps list | grep -q "crypto-trading-bot"; then
    echo -e "${YELLOW}Creating new Fly app...${NC}"
    flyctl apps create crypto-trading-bot --org personal
fi

# Set secrets from .env file
echo -e "${YELLOW}Setting environment secrets...${NC}"
if [ -f .env ]; then
    # Read .env file and set secrets
    while IFS='=' read -r key value; do
        # Skip comments and empty lines
        [[ "$key" =~ ^#.*$ ]] && continue
        [[ -z "$key" ]] && continue

        # Remove quotes from value
        value="${value%\"}"
        value="${value#\"}"

        # Set secret in Fly
        echo "Setting $key..."
        echo "$value" | flyctl secrets set "$key"=- --app crypto-trading-bot
    done < .env
else
    echo -e "${RED}❌ .env file not found${NC}"
    echo "Please create .env file with your API keys"
    exit 1
fi

# Deploy the application
echo -e "${GREEN}🚀 Deploying application...${NC}"
flyctl deploy --app crypto-trading-bot

# Check deployment status
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Deployment successful!${NC}"
    echo ""
    echo "🌐 Your trading bot is now live at:"
    flyctl info --app crypto-trading-bot | grep Hostname
    echo ""
    echo "📊 Monitoring dashboard: https://crypto-trading-bot.fly.dev:3001"
    echo "🔍 View logs: flyctl logs --app crypto-trading-bot"
    echo "📈 Check status: flyctl status --app crypto-trading-bot"
    echo ""
    echo -e "${YELLOW}⚠️  IMPORTANT: Your bot is now trading with REAL MONEY ($60)${NC}"
    echo "Monitor closely at: https://crypto-trading-bot.fly.dev:3001"
else
    echo -e "${RED}❌ Deployment failed${NC}"
    echo "Check logs with: flyctl logs --app crypto-trading-bot"
    exit 1
fi