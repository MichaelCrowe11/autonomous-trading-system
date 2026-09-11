# autonomous-trading-system

A Node.js crypto trading loop that scans markets, asks OpenAI for trade signals, sizes positions, and places orders through ccxt, with a small monitoring dashboard.

## Status

`experimental`

All five commits fall between 2025-09-15 and 2025-09-16. Nothing has been committed since. On 2026-09-10 the dependencies installed, the eight bundled tests passed, and the monitoring server started, so the code runs. The trading loop itself was not run and has not been validated.

What does not work:

- `npm run mock` points at `src/mock-trading.js`, which does not exist.
- `npm run backtest` and `npm run optimize` only print "coming soon". There is no backtesting.
- The Fly.io app in `fly.toml` (`crypto-trading-bot-14904`) no longer answers. `curl https://crypto-trading-bot-14904.fly.dev/api/health` got a connection reset on 2026-09-10. `crypto-trading-bot.fly.dev` timed out.
- No Railway deployment URL is recorded anywhere in the repository. The Pipedream webhook URLs in `pipedream/` are placeholders.
- `GET /api/health` on the monitoring server reports OpenAI, Coinbase, and Binance as "healthy" without contacting any of them. `checkAPIConnections` in `src/modules/monitoringSystem.js` sleeps a random 0 to 100 ms and sets the status to `healthy`.
- The `deploy` job in `.github/workflows/deploy.yml` only echoes text. It deploys nothing.

## Install and first run

Run on 2026-09-10 with Node v26.5.0 and npm 11.17.0. No API keys, no `.env` file.

```
git clone https://github.com/MichaelCrowe11/autonomous-trading-system
cd autonomous-trading-system
npm ci
npm test
```

Output, trimmed:

```
Running: Market Scanner - Basic functionality
PASSED: Market Scanner - Basic functionality
Running: Risk Manager - Kelly sizing calculation
PASSED: Risk Manager - Kelly sizing calculation
Running: Order Executor - Mock order execution
PASSED: Order Executor - Mock order execution
Running: Position Manager - Position lifecycle
PASSED: Position Manager - Position lifecycle
Running: Performance Analyzer - Metrics calculation
PASSED: Performance Analyzer - Metrics calculation
Running: Circuit Breaker - State management
PASSED: Circuit Breaker - State management
Running: Integration - Complete trading cycle
PASSED: Integration - Complete trading cycle
   Passed: 8
   Failed: 0
   Total: 8
```

The tests use mock signals and mock orders. They do not touch the network.

Monitoring server:

```
PORT=18089 node src/monitoring-server.js
```

```
$ curl -s http://127.0.0.1:18089/api/health
{"timestamp":1789103004111,"uptime":5908,...,"apis":{"openai":{"status":"healthy","latency":78},"coinbase":{"status":"healthy","latency":71},"binance":{"status":"healthy","latency":54}},"circuitBreaker":{"status":"CLOSED","failures":0,"lastFailure":null}}
```

Those three "healthy" values are fabricated (see Status). `GET /` returned the dashboard HTML with status 200.

Steps not run: `npm start` (the trading loop in `src/index.js`), `npm run production:test`, `scripts/railway-start.js`, any Docker build, `fly deploy`, any Railway or Pipedream step. No exchange key, OpenAI key, or xAI key was used. No order was placed.

## What runs today

- `src/index.js`: the loop. Scans symbols every `scanInterval` (60 s default), generates a signal, runs risk checks, executes, then manages positions. `TEST_MODE` defaults to on; orders are mocked unless `TEST_MODE=false`.
- `src/modules/aiSignalGenerator.js`: builds a prompt and calls OpenAI when a key is present and test mode is off; otherwise returns mock signals.
- `src/modules/orderExecutor.js`: ccxt clients for Coinbase, Binance, and Kraken, created only when both key and secret are set. Sandbox mode is used in test mode.
- `src/modules/riskManager.js`, `positionManager.js`, `circuitBreaker.js`, `performanceAnalyzer.js`: position sizing, trailing stops, failure counting, and metrics. Covered by `tests/run-tests.js`.
- `src/strategies/`: five strategy files (arbitrage, marketMaking, meanReversion, momentum, trendFollowing).
- `src/monitoring-server.js`: Express plus WebSocket dashboard on port 8080 by default, serving `monitoring/dashboard.html` and the `/api/*` routes.
- `next-gen-ui/` and `wallet-integration/`: static HTML and JS, including an xAI request helper. Not wired into the server.

## Roadmap

None committed. The two open pull requests are Dependabot bumps.

## Limits

- This is not financial advice. Nothing in this repository shows that a real-money trade was ever completed or that any strategy was validated. The documents in the repo describe a $60 live test on Fly.io; the code and this README do not confirm it happened.
- With `TEST_MODE=false` and exchange keys set, `src/index.js` places real orders. `railway.toml` ships with `TEST_MODE = "false"`, `ENABLE_LIVE_TRADING = "true"`, and `INITIAL_CAPITAL = "60"`. Do not deploy it with funded exchange keys.
- Live mode requires an OpenAI key and will spend on every scan cycle.
- The monitoring health endpoint does not check anything external. Do not use it as evidence that a service is up.
- The many `*.md` files at the top level (`PRODUCTION_READY.md`, `DEPLOYMENT_SUCCESS.md`, `SYSTEM_COMPLETE.md`, and others) were written during the two-day build and describe intent, not verified state.

## License and contact

No license file. The old README said MIT, but no LICENSE file exists in the repository.

Contact: michael@crowelogic.com
