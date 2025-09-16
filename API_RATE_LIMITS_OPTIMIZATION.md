# API Rate Limits & Optimization Guide

## Exchange API Rate Limits

### Coinbase Pro
- **REST API**: 10 requests per second (public), 15 requests per second (private)
- **WebSocket**: 750 messages per second
- **Order Placement**: 8 per second
- **Order Cancellation**: 100 per second

### Binance
- **Weight System**: 1200 weight per minute
- **Order Placement**: 10 orders per second, 100 orders per 10 seconds
- **Raw Requests**: 5000 per 5 minutes
- **WebSocket Connections**: 5 per IP

### Kraken
- **Tier-based System**: Starting at 15/60 for unverified
- **Verified Accounts**: 20 calls per second
- **Trading Endpoints**: 60 per minute
- **Order Book**: 10 per minute

## OpenAI API Limits
- **GPT-4**: 10,000 tokens per minute (Tier 1)
- **GPT-3.5**: 60,000 tokens per minute
- **Rate Limit**: 3 requests per minute (Tier 1)
- **Monthly Usage**: Based on subscription tier

## Optimization Strategies

### 1. Request Batching
```javascript
// Batch multiple market data requests
const batchMarketData = async (symbols) => {
    const batchSize = 5;
    const results = [];

    for (let i = 0; i < symbols.length; i += batchSize) {
        const batch = symbols.slice(i, i + batchSize);
        const promises = batch.map(symbol => getMarketData(symbol));
        const batchResults = await Promise.all(promises);
        results.push(...batchResults);

        // Rate limit delay
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    return results;
};
```

### 2. Caching Strategy
```javascript
const cache = new Map();
const CACHE_TTL = 60000; // 1 minute

const getCachedData = async (key, fetcher) => {
    const cached = cache.get(key);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.data;
    }

    const data = await fetcher();
    cache.set(key, { data, timestamp: Date.now() });
    return data;
};
```

### 3. WebSocket vs REST
- Use WebSocket for real-time price updates
- Use REST for order placement and account info
- Maintain persistent WebSocket connections
- Implement reconnection logic

### 4. Rate Limiter Implementation
```javascript
class RateLimiter {
    constructor(maxRequests, timeWindow) {
        this.maxRequests = maxRequests;
        this.timeWindow = timeWindow;
        this.requests = [];
    }

    async throttle() {
        const now = Date.now();
        this.requests = this.requests.filter(t => now - t < this.timeWindow);

        if (this.requests.length >= this.maxRequests) {
            const oldestRequest = this.requests[0];
            const waitTime = this.timeWindow - (now - oldestRequest) + 100;
            await new Promise(resolve => setTimeout(resolve, waitTime));
        }

        this.requests.push(Date.now());
    }
}

// Exchange-specific limiters
const coinbaseLimiter = new RateLimiter(15, 1000);
const binanceLimiter = new RateLimiter(20, 1000);
const openaiLimiter = new RateLimiter(3, 60000);
```

### 5. Priority Queue System
```javascript
class PriorityRequestQueue {
    constructor() {
        this.high = [];    // Trading signals, order placement
        this.medium = [];  // Market data updates
        this.low = [];     // Analytics, reporting
    }

    enqueue(request, priority = 'medium') {
        this[priority].push(request);
    }

    async process() {
        while (true) {
            let request = this.high.shift() ||
                         this.medium.shift() ||
                         this.low.shift();

            if (request) {
                await request.execute();
                await this.rateLimit();
            } else {
                await new Promise(resolve => setTimeout(resolve, 100));
            }
        }
    }
}
```

## Best Practices

### 1. Exponential Backoff
```javascript
const executeWithRetry = async (fn, maxRetries = 3) => {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await fn();
        } catch (error) {
            if (error.code === 'RATE_LIMIT_EXCEEDED') {
                const delay = Math.pow(2, i) * 1000;
                console.log(`Rate limited, waiting ${delay}ms`);
                await new Promise(resolve => setTimeout(resolve, delay));
            } else {
                throw error;
            }
        }
    }
    throw new Error('Max retries exceeded');
};
```

### 2. Circuit Breaker Pattern
- Track API failures
- Open circuit after threshold
- Half-open state for testing
- Automatic recovery

### 3. Data Aggregation
- Combine multiple data points per request
- Use bulk endpoints when available
- Minimize redundant calls

### 4. Time-based Scheduling
```javascript
// Spread requests across time windows
const scheduleRequests = (requests, window = 60000) => {
    const interval = window / requests.length;

    requests.forEach((request, index) => {
        setTimeout(() => request.execute(), index * interval);
    });
};
```

## Monitoring & Alerts

### Rate Limit Tracking
```javascript
const monitorRateLimits = {
    coinbase: { used: 0, limit: 15, reset: Date.now() + 1000 },
    binance: { used: 0, limit: 1200, reset: Date.now() + 60000 },
    openai: { used: 0, limit: 3, reset: Date.now() + 60000 }
};

// Update after each request
const updateRateLimit = (exchange, headers) => {
    if (headers['x-ratelimit-remaining']) {
        monitorRateLimits[exchange].used =
            monitorRateLimits[exchange].limit -
            parseInt(headers['x-ratelimit-remaining']);
    }
};
```

### Alert Thresholds
- 80% rate limit usage: Warning
- 90% rate limit usage: Critical
- 429 errors: Immediate backoff
- Circuit breaker triggered: Notification

## Emergency Protocols

### Rate Limit Exceeded
1. Immediate exponential backoff
2. Switch to backup exchange if available
3. Queue non-critical requests
4. Alert monitoring system

### API Degradation
1. Increase cache TTL
2. Reduce request frequency
3. Prioritize essential operations
4. Enable fallback mode

## Cost Optimization

### OpenAI Usage
- Use GPT-3.5 for routine analysis
- Reserve GPT-4 for complex decisions
- Implement prompt caching
- Batch similar analyses

### Exchange Fees
- Use maker orders when possible (lower fees)
- Consolidate small trades
- Monitor fee tiers for volume discounts

## Implementation Checklist

- [ ] Implement rate limiters for each API
- [ ] Set up request queuing system
- [ ] Configure caching layer
- [ ] Add retry logic with backoff
- [ ] Create monitoring dashboard
- [ ] Set up alerting system
- [ ] Test rate limit handling
- [ ] Document rate limit headers
- [ ] Implement circuit breakers
- [ ] Optimize request batching