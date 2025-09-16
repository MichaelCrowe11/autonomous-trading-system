# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a sophisticated autonomous cryptocurrency trading system with multiple components:
- **Core Trading Engine**: AI-powered trading with risk management
- **Next-Gen UI**: Psychology-driven frontend with real-time data
- **Wallet Integration**: Multi-chain Web3 wallet support
- **Production Deployment**: Fly.io cloud deployment with monitoring

## Development Commands

### Local Development
```bash
# Start main trading system
npm start                    # Production mode
npm run dev                  # Development mode with file watching
npm run mock                 # Mock trading mode for testing

# UI Development
npm run monitor              # Start monitoring dashboard on port 8080

# Testing
npm test                     # Run full test suite
npm run test:preflight       # Pre-deployment checks only

# Production Testing
npm run production:test      # Start production test with $60 capital
npm run production:recover   # Recover from failed production test
```

### Deployment Commands
```bash
# Fly.io Deployment
flyctl deploy --app crypto-trading-bot-14904
flyctl status --app crypto-trading-bot-14904
flyctl logs --app crypto-trading-bot-14904

# Production deployment script
./deploy-production.sh       # Complete deployment pipeline

# Utility commands
npm run quick-start          # Quick system verification
npm run emergency:stop       # Emergency trading halt
```

## Core Architecture

### Main Trading System (`src/`)
The system follows a modular pipeline architecture where each component has a specific responsibility:

**Main Flow**: `MarketScanner` → `AISignalGenerator` → `RiskManager` → `OrderExecutor` → `PositionManager`

**Key Modules**:
- `index.js`: Main orchestrator class that coordinates all modules
- `modules/marketScanner.js`: Real-time market analysis with technical indicators
- `modules/aiSignalGenerator.js`: Ensemble of 5 trading strategies with AI decision making
- `modules/riskManager.js`: Kelly Criterion position sizing and comprehensive risk controls
- `modules/orderExecutor.js`: Smart order routing across exchanges (CCXT integration)
- `modules/positionManager.js`: Automated position management with trailing stops
- `modules/circuitBreaker.js`: Emergency stop system with multiple failure triggers
- `modules/performanceAnalyzer.js`: Real-time performance metrics and optimization

### Configuration System
- Environment-driven configuration with `.env` files
- Three configuration modes: development, production-test, production
- `config/config.js`: Default configuration values
- `config/production-test.config.js`: Conservative settings for initial live trading
- `production.config.js`: Full production configuration

### Next-Gen UI (`next-gen-ui/`)
Psychology-driven interface built with modern design principles:

**Core Files**:
- `index.html`: Main dashboard with glass morphism design
- `styles/design-system.css`: Complete design system with color psychology
- `js/xai-integration.js`: XAI Grok API integration for AI insights

**Design Philosophy**: Uses cognitive load management, F-pattern layouts, and behavioral psychology for optimal trading decisions.

### Wallet Integration (`wallet-integration/`)
Universal Web3 wallet connector supporting multiple wallets and chains:

**Key Components**:
- `wallet-connector.js`: Universal wallet abstraction layer
- `wallet-ui.html`: Wallet connection interface
- `package.json`: Specialized dependencies for Web3 integration

**Supported Features**:
- 5 wallet types (MetaMask, WalletConnect, Coinbase, Binance, Hardware)
- 9 blockchain networks (Ethereum, BSC, Polygon, Arbitrum, etc.)
- DEX trading integration (Uniswap, PancakeSwap, SushiSwap)

### Production Deployment
Multi-service architecture using Supervisor on Fly.io:

**Services**:
- Nginx reverse proxy (port 8080)
- Node.js monitoring server (port 3001)
- Trading engine backend
- WebSocket for real-time updates

**Configuration Files**:
- `fly.toml`: Fly.io app configuration
- `Dockerfile.production`: Multi-stage production build
- `deploy-production.sh`: Automated deployment pipeline

## Critical Environment Variables

### Required for Trading
```bash
OPENAI_API_KEY=           # AI trading decisions
COINBASE_API_KEY=         # Exchange API access
COINBASE_SECRET=
COINBASE_PASSPHRASE=
INITIAL_CAPITAL=60        # Starting capital amount
```

### Optional Enhancements
```bash
XAI_API_KEY=              # XAI Grok integration
BINANCE_API_KEY=          # Additional exchange
INFURA_ID=                # Web3 provider
ETHERSCAN_API_KEY=        # Blockchain data
```

## Testing Strategy

### Test Structure (`tests/`)
- `run-tests.js`: Main test runner
- Component-specific test files for each module
- Integration tests for complete trading workflows
- Mock implementations for safe testing

### Safety Features
- Test mode is default (TEST_MODE=true)
- Mock trading prevents real money loss
- Circuit breaker protection in all modes
- Comprehensive risk limits and position sizing

## Risk Management Philosophy

The system implements multiple layers of protection:

1. **Position Level**: Kelly Criterion sizing, correlation limits, volatility adjustments
2. **Portfolio Level**: Maximum drawdown (5%), daily loss limits (3%), exposure caps
3. **System Level**: Circuit breakers, emergency stops, comprehensive monitoring

## AI Integration

### XAI Grok Integration
- Real-time market analysis with 87% confidence scoring
- Pattern recognition for chart analysis
- Sentiment analysis from social media
- Risk assessment for position sizing

### Trading Strategies
The system uses an ensemble of 5 strategies:
1. Momentum (RSI, MACD, volume)
2. Mean Reversion (Bollinger Bands)
3. Trend Following (EMA crossovers)
4. Arbitrage (cross-exchange)
5. Market Making (spread-based)

## Production Monitoring

### Health Endpoints
- `/api/health`: System status
- `/api/metrics`: Performance data
- `/api/positions`: Current positions
- `/api/trades`: Trade history

### Monitoring Tools
```bash
flyctl logs --app crypto-trading-bot-14904    # Live logs
flyctl status --app crypto-trading-bot-14904  # App status
curl https://crypto-trading-bot-14904.fly.dev/api/health  # Health check
```

## File Structure Context

- `src/`: Core trading engine and modules
- `next-gen-ui/`: Frontend interface with design psychology
- `wallet-integration/`: Web3 wallet connection system
- `scripts/`: Deployment and utility scripts
- `tests/`: Comprehensive test suite
- `monitoring/`: Dashboard and monitoring tools
- Root configuration files: `package.json`, `fly.toml`, `.env files`

## Development Workflow

1. **Local Development**: Use `npm run dev` for file watching
2. **Testing**: Run `npm test` before any deployment
3. **Pre-flight**: Use `npm run test:preflight` before production
4. **Staging**: Deploy to test environment first
5. **Production**: Use `./deploy-production.sh` for full deployment
6. **Monitoring**: Check `/api/health` and Fly.io logs regularly

## Security Considerations

- All API keys stored as Fly.io secrets
- Non-custodial wallet integration (users control private keys)
- Rate limiting and circuit breakers prevent runaway trading
- Comprehensive logging for audit trails
- Test mode default prevents accidental live trading