# Production Test Guide - Autonomous Trading System

## ✅ System Status: READY FOR PRODUCTION TESTING

### Completed Setup

1. **Risk Management System**
   - ✅ Stop-loss implementation (1-2% per trade)
   - ✅ Trailing stops (1.5% distance)
   - ✅ Position sizing with Kelly Criterion
   - ✅ Maximum drawdown protection (5% for testing)
   - ✅ Emergency shutdown triggers

2. **API Rate Limit Optimization**
   - ✅ Documented rate limits for all exchanges
   - ✅ Rate limiter implementation
   - ✅ Request batching and caching
   - ✅ Priority queue system
   - ✅ Circuit breaker pattern

3. **Production Test Configuration**
   - ✅ Ultra-conservative settings ($100 initial capital)
   - ✅ Single position limit
   - ✅ High confidence threshold (75%)
   - ✅ Aggressive circuit breakers
   - ✅ 48-hour test phase

4. **Monitoring & Alerts**
   - ✅ Real-time dashboard (http://localhost:3001)
   - ✅ WebSocket live updates
   - ✅ Alert system with thresholds
   - ✅ Performance tracking
   - ✅ Detailed logging

## 🚀 Quick Start Production Test

### Step 1: Final Configuration Check

```bash
# Verify your .env file has these keys:
cat .env | grep -E "OPENAI_API_KEY|COINBASE_API_KEY"
```

### Step 2: Run Pre-flight Checks

```bash
npm run test:preflight
```

This will verify:
- API keys are valid
- Configuration is safe
- Monitoring is ready
- Safety features are enabled

### Step 3: Start Production Test

```bash
npm run production:test
```

Or manually:

```bash
node scripts/start-production-test.js
```

### Step 4: Monitor Performance

Open your browser to: http://localhost:3001

Monitor these metrics:
- Current P&L
- Open positions
- Win/loss ratio
- Drawdown percentage
- API call rates

## 📊 Production Test Parameters

| Parameter | Value | Safety Level |
|-----------|-------|--------------|
| Initial Capital | $100 | Ultra Safe |
| Max Position Size | 10% ($10) | Conservative |
| Stop Loss | 1% | Tight |
| Max Daily Loss | 3% ($3) | Very Conservative |
| Min Confidence | 75% | High |
| Max Open Positions | 1 | Minimal Risk |
| Trading Pairs | BTC/USDT only | Single focus |
| Scan Interval | 5 minutes | Slow & Steady |

## 🛡️ Safety Features Active

### 1. Circuit Breakers
- Triggers after 3 consecutive losses
- 30-minute cooldown period
- 4% drawdown automatic stop
- Emergency shutdown at 10% loss

### 2. Position Management
- Automatic stop-loss on every trade
- Trailing stops for profit protection
- Partial profit taking at 1x, 1.25x, 1.5x
- Maximum single position exposure

### 3. Risk Controls
- Kelly Criterion position sizing (25% of Kelly)
- Correlation checks
- Volatility adjustments
- Liquidity verification

## 📈 Success Criteria (48-hour test)

- [ ] Minimum 5 trades executed
- [ ] Maximum drawdown < 5%
- [ ] Sharpe ratio > 0.5
- [ ] Break-even or profitable
- [ ] No system crashes
- [ ] All stops triggered correctly

## 🚨 Emergency Procedures

### Manual Stop
```bash
# Graceful shutdown
Ctrl+C

# Force stop (if needed)
killall node
```

### Emergency Position Close
```bash
# Close all positions immediately
curl -X POST http://localhost:3001/api/emergency/close-all
```

### Recovery
```bash
# Check last session
cat logs/session_*.json | tail -1

# Restart with recovery
npm run production:recover
```

## 📝 Monitoring Checklist

### Every Hour
- [ ] Check current P&L
- [ ] Verify position sizes
- [ ] Review any alerts
- [ ] Check API rate limit usage
- [ ] Confirm stops are in place

### Every 6 Hours
- [ ] Review trade history
- [ ] Check win/loss ratio
- [ ] Verify drawdown levels
- [ ] Examine error logs
- [ ] Confirm monitoring is active

### Daily
- [ ] Full performance review
- [ ] System health check
- [ ] API cost analysis
- [ ] Risk metrics evaluation
- [ ] Decision to continue/adjust

## 🔄 Phase Progression

### Phase 1 (Current) - Days 1-2
- $100 capital
- Single position
- BTC/USDT only
- 1% stop loss

### Phase 2 (After Success) - Days 3-7
- $250 capital
- 2 positions max
- Add ETH/USDT
- 1.5% stop loss

### Phase 3 (Production) - Week 2+
- $500-1000 capital
- 3 positions max
- Top 5 pairs
- 2% stop loss
- Full automation

## ⚠️ Important Reminders

1. **This uses REAL MONEY** - Even though it's a small amount, treat it seriously
2. **Monitor closely** for the first 2 hours
3. **Don't modify** configuration during testing
4. **Keep logs** for analysis
5. **Document issues** for improvement

## 📞 Support Resources

- Logs: `./logs/`
- Dashboard: http://localhost:3001
- Config: `./config/production-test.config.js`
- Emergency stop: `Ctrl+C`

## ✅ Ready to Start?

If all checks pass and you're ready:

```bash
npm run production:test
```

The system will:
1. Run pre-flight checks
2. Confirm you want to proceed
3. Start monitoring server
4. Launch trading engine
5. Begin automated trading

Good luck! Remember to monitor closely for the first hour. 🚀