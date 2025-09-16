#!/bin/bash

# Update Fly.io deployment with new UI and XAI integration

echo "🚀 Updating Trading System with Next-Gen UI"

# Pull current secrets from Fly.io
echo "📥 Pulling current secrets..."
flyctl secrets list --app crypto-trading-bot-14904 > current-secrets.txt

# Add XAI Grok API key
echo "🤖 Adding XAI Grok integration..."
read -p "Enter your XAI API key (or press Enter to skip): " XAI_KEY
if [ ! -z "$XAI_KEY" ]; then
    flyctl secrets set XAI_API_KEY="$XAI_KEY" --app crypto-trading-bot-14904
fi

# Update environment for enhanced UI
echo "🎨 Configuring enhanced UI settings..."
flyctl secrets set \
    UI_MODE="next-gen" \
    ENABLE_ADVANCED_CHARTS="true" \
    ENABLE_AI_INSIGHTS="true" \
    ENABLE_DESIGN_PSYCHOLOGY="true" \
    --app crypto-trading-bot-14904

# Deploy updated application
echo "📦 Deploying updated application..."
flyctl deploy --app crypto-trading-bot-14904

# Check deployment status
echo "✅ Checking deployment status..."
flyctl status --app crypto-trading-bot-14904

echo "
🎉 Deployment Complete!

Access your enhanced trading system:
- Dashboard: https://crypto-trading-bot-14904.fly.dev
- API: https://crypto-trading-bot-14904.fly.dev/api
- WebSocket: wss://crypto-trading-bot-14904.fly.dev/ws

Features enabled:
✅ Next-gen UI with design psychology
✅ XAI Grok integration
✅ Real-time data visualization
✅ Advanced charting
✅ AI-powered insights
"