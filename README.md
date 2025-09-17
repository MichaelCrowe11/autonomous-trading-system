# Autonomous Trading System 🤖💰

AI-powered cryptocurrency trading system with psychology-driven UI and live production deployment on Railway.

## Features

- **AI Trading Engine**: OpenAI-powered decision making with 5 trading strategies
- **XAI Grok Integration**: Advanced market analysis and pattern recognition
- **Next-Gen UI**: Psychology-driven design with real-time visualization
- **Wallet Integration**: Universal connector for MetaMask, WalletConnect, Coinbase
- **Multi-Exchange Support**: Coinbase Pro, Binance via CCXT
- **Production Ready**: Railway deployment with monitoring and health checks

## Safety Features

- **Circuit Breaker**: Automatic shutdown on critical failures
- **Risk Management**: 5% max drawdown, 1% stop loss per trade
- **Daily Loss Limit**: Maximum $1.80 daily loss protection
- **Position Sizing**: Kelly Criterion with correlation analysis
- **Emergency Stop**: Manual override capability

## Quick Start

```bash
# Install dependencies
npm install

# Run in test mode (no real money)
npm start

# Run production test ($60 capital)
npm run production:test

# Deploy to Railway
npm run railway:guide
```

## Configuration

Create `.env` file with your API keys:

```env
# Required
OPENAI_API_KEY=your_openai_key
COINBASE_API_KEY=your_coinbase_key
COINBASE_SECRET=your_coinbase_secret
COINBASE_PASSPHRASE=your_coinbase_passphrase

# Optional
XAI_API_KEY=your_xai_key
BINANCE_API_KEY=your_binance_key
BINANCE_SECRET=your_binance_secret
```

## Deployment

### Railway (Recommended)

1. Push to GitHub
2. Connect to Railway.app
3. Set environment variables
4. Deploy with one click

### Local Development

```bash
npm run dev  # Development mode
npm test     # Run tests
npm run mock # Mock trading
```

## Architecture

- **Trading Engine**: Modular pipeline with AI decision making
- **Risk Manager**: Multi-layer protection system
- **UI Dashboard**: Real-time monitoring with WebSocket
- **Wallet Connector**: Web3 integration for DeFi trading

## Production Settings

- Initial Capital: $60
- Max Drawdown: 5%
- Stop Loss: 1% per trade
- Daily Loss Limit: 3% ($1.80)
- Min Confidence: 75%
- Max Positions: 3

## License

MIT

---

Built with Claude Code 🤖
