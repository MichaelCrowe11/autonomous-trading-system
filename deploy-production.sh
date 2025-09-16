#!/bin/bash

# Production Deployment Script
# Complete Trading System with Wallet Integration

echo "🚀 Launching Complete Trading System to Production"
echo "================================================"

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check prerequisites
echo -e "${YELLOW}Checking prerequisites...${NC}"

# Check if Fly CLI is installed
if ! command -v flyctl &> /dev/null; then
    echo -e "${RED}❌ Fly CLI not installed${NC}"
    exit 1
fi

# Check if logged in
if ! flyctl auth whoami &> /dev/null; then
    echo -e "${YELLOW}Logging into Fly.io...${NC}"
    flyctl auth login
fi

# App configuration
APP_NAME="crypto-trading-bot-14904"

echo -e "${GREEN}✅ Prerequisites checked${NC}"

# Update secrets for production
echo -e "${YELLOW}Configuring production secrets...${NC}"

# Core secrets (already set)
echo "Core trading secrets: Already configured"

# Add Web3/Wallet secrets if available
if [ ! -z "$INFURA_ID" ]; then
    flyctl secrets set INFURA_ID="$INFURA_ID" --app $APP_NAME
fi

if [ ! -z "$ETHERSCAN_API_KEY" ]; then
    flyctl secrets set ETHERSCAN_API_KEY="$ETHERSCAN_API_KEY" --app $APP_NAME
fi

# Set production mode
flyctl secrets set \
    NODE_ENV="production" \
    UI_MODE="next-gen" \
    ENABLE_WALLET_TRADING="true" \
    ENABLE_AI_INSIGHTS="true" \
    ENABLE_ADVANCED_CHARTS="true" \
    PRODUCTION_MODE="true" \
    --app $APP_NAME

echo -e "${GREEN}✅ Secrets configured${NC}"

# Scale resources for production
echo -e "${YELLOW}Scaling resources for production...${NC}"
flyctl scale vm shared-cpu-1x --memory 512 --app $APP_NAME

# Deploy application
echo -e "${YELLOW}Deploying to production...${NC}"
flyctl deploy --app $APP_NAME --strategy rolling

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Deployment successful!${NC}"

    # Get app info
    echo -e "\n${GREEN}🎉 PRODUCTION DEPLOYMENT COMPLETE${NC}"
    echo "=================================="

    # Display URLs
    echo -e "\n📊 Access Points:"
    echo -e "Main Dashboard: ${GREEN}https://$APP_NAME.fly.dev${NC}"
    echo -e "Wallet Interface: ${GREEN}https://$APP_NAME.fly.dev/wallet${NC}"
    echo -e "API Endpoint: ${GREEN}https://$APP_NAME.fly.dev/api${NC}"
    echo -e "WebSocket: ${GREEN}wss://$APP_NAME.fly.dev/ws${NC}"

    # Display features
    echo -e "\n✨ Features Enabled:"
    echo "✅ Advanced UI with Design Psychology"
    echo "✅ XAI Grok Integration"
    echo "✅ Multi-Wallet Support (MetaMask, WalletConnect, etc.)"
    echo "✅ DEX Trading (Uniswap, PancakeSwap, SushiSwap)"
    echo "✅ Multi-Chain Support (ETH, BSC, Polygon, etc.)"
    echo "✅ Real-time WebSocket Updates"
    echo "✅ AI-Powered Market Analysis"
    echo "✅ Risk Management System"

    # Show monitoring commands
    echo -e "\n🔍 Monitoring Commands:"
    echo "View logs: flyctl logs --app $APP_NAME"
    echo "Check status: flyctl status --app $APP_NAME"
    echo "View metrics: flyctl dashboard --app $APP_NAME"
    echo "SSH access: flyctl ssh console --app $APP_NAME"

    # Trading info
    echo -e "\n💰 Trading Configuration:"
    echo "Initial Capital: \$60"
    echo "Max Position Size: 10% (\$6)"
    echo "Stop Loss: 1% per trade"
    echo "Daily Loss Limit: 3% (\$1.80)"
    echo "Min Confidence: 75%"

    # Important notes
    echo -e "\n${YELLOW}⚠️  IMPORTANT NOTES:${NC}"
    echo "1. This is LIVE PRODUCTION with REAL MONEY"
    echo "2. Monitor closely for the first 24 hours"
    echo "3. All wallet connections require user approval"
    echo "4. DEX trades incur gas fees"
    echo "5. Circuit breaker activates after 3 losses"

    # Health check
    echo -e "\n🏥 Running health check..."
    curl -s https://$APP_NAME.fly.dev/api/health | jq '.' 2>/dev/null || echo "Health endpoint warming up..."

else
    echo -e "${RED}❌ Deployment failed${NC}"
    echo "Check logs with: flyctl logs --app $APP_NAME"
    exit 1
fi

echo -e "\n${GREEN}🚀 System is live and trading!${NC}"