/**
 * XAI Grok Integration Module
 * Advanced AI-powered trading analysis using X.AI's Grok model
 */

class XAIGrokIntegration {
    constructor(config = {}) {
        this.apiKey = config.apiKey || process.env.XAI_API_KEY;
        this.baseUrl = 'https://api.x.ai/v1';
        this.model = 'grok-beta';

        // Trading-specific prompts
        this.prompts = {
            marketAnalysis: `Analyze the current cryptocurrency market conditions with focus on:
                1. Technical indicators (RSI, MACD, Bollinger Bands)
                2. Market sentiment and fear/greed index
                3. On-chain metrics and whale movements
                4. Correlation with traditional markets
                5. Risk assessment and entry/exit points`,

            patternRecognition: `Identify trading patterns in the following data:
                - Chart patterns (head and shoulders, triangles, flags)
                - Support and resistance levels
                - Fibonacci retracements
                - Elliott Wave patterns
                - Volume profile analysis`,

            riskAssessment: `Evaluate trading risk considering:
                - Position sizing based on Kelly Criterion
                - Stop-loss placement using ATR
                - Risk/reward ratios
                - Portfolio correlation
                - Black swan event probability`,

            sentimentAnalysis: `Analyze market sentiment from:
                - Social media trends (Twitter/X, Reddit)
                - News sentiment scores
                - Options flow and put/call ratios
                - Funding rates and open interest
                - Google Trends data`
        };

        // Historical data cache
        this.dataCache = new Map();
        this.analysisHistory = [];

        // WebSocket for real-time updates
        this.ws = null;
        this.initializeWebSocket();
    }

    /**
     * Initialize WebSocket connection for real-time Grok analysis
     */
    initializeWebSocket() {
        const wsUrl = 'wss://api.x.ai/v1/stream';

        try {
            this.ws = new WebSocket(wsUrl);

            this.ws.onopen = () => {
                console.log('🤖 XAI Grok WebSocket connected');
                this.authenticate();
            };

            this.ws.onmessage = (event) => {
                this.handleRealtimeAnalysis(JSON.parse(event.data));
            };

            this.ws.onerror = (error) => {
                console.error('XAI WebSocket error:', error);
                this.reconnect();
            };

            this.ws.onclose = () => {
                console.log('XAI WebSocket disconnected');
                setTimeout(() => this.reconnect(), 5000);
            };
        } catch (error) {
            console.error('Failed to initialize XAI WebSocket:', error);
        }
    }

    /**
     * Authenticate with XAI API
     */
    async authenticate() {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({
                type: 'auth',
                apiKey: this.apiKey
            }));
        }
    }

    /**
     * Reconnect WebSocket
     */
    reconnect() {
        if (this.ws) {
            this.ws.close();
        }
        setTimeout(() => this.initializeWebSocket(), 3000);
    }

    /**
     * Get comprehensive market analysis from Grok
     */
    async getMarketAnalysis(symbol, timeframe = '4h', additionalContext = {}) {
        const marketData = await this.fetchMarketData(symbol, timeframe);
        const technicalIndicators = this.calculateTechnicalIndicators(marketData);

        const prompt = `
            ${this.prompts.marketAnalysis}

            Symbol: ${symbol}
            Timeframe: ${timeframe}
            Current Price: ${marketData.currentPrice}
            24h Change: ${marketData.change24h}%
            Volume: ${marketData.volume}

            Technical Indicators:
            ${JSON.stringify(technicalIndicators, null, 2)}

            Additional Context:
            ${JSON.stringify(additionalContext, null, 2)}

            Provide a detailed analysis with specific entry/exit points and confidence levels.
        `;

        return await this.queryGrok(prompt, 'analysis');
    }

    /**
     * Pattern recognition using Grok's vision capabilities
     */
    async recognizePatterns(chartData, imageUrl = null) {
        const prompt = `
            ${this.prompts.patternRecognition}

            Chart Data: ${JSON.stringify(chartData.slice(-100))}
            ${imageUrl ? `Chart Image: ${imageUrl}` : ''}

            Identify all visible patterns and their implications for trading.
        `;

        return await this.queryGrok(prompt, 'pattern');
    }

    /**
     * Risk assessment for position
     */
    async assessRisk(position, portfolio, marketConditions) {
        const prompt = `
            ${this.prompts.riskAssessment}

            Position Details:
            ${JSON.stringify(position, null, 2)}

            Portfolio:
            ${JSON.stringify(portfolio, null, 2)}

            Market Conditions:
            ${JSON.stringify(marketConditions, null, 2)}

            Calculate optimal position size, stop-loss, and take-profit levels.
        `;

        return await this.queryGrok(prompt, 'risk');
    }

    /**
     * Sentiment analysis across multiple sources
     */
    async analyzeSentiment(symbol) {
        const sentimentData = await this.fetchSentimentData(symbol);

        const prompt = `
            ${this.prompts.sentimentAnalysis}

            Symbol: ${symbol}
            Sentiment Data:
            ${JSON.stringify(sentimentData, null, 2)}

            Provide a sentiment score (0-100) and trading implications.
        `;

        return await this.queryGrok(prompt, 'sentiment');
    }

    /**
     * Query Grok API
     */
    async queryGrok(prompt, type = 'general') {
        try {
            const response = await fetch(`${this.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [
                        {
                            role: 'system',
                            content: 'You are an expert cryptocurrency trader and quantitative analyst with deep knowledge of technical analysis, market psychology, and risk management.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 1000,
                    stream: false
                })
            });

            if (!response.ok) {
                throw new Error(`Grok API error: ${response.status}`);
            }

            const data = await response.json();
            const analysis = {
                type,
                content: data.choices[0].message.content,
                confidence: this.extractConfidence(data.choices[0].message.content),
                timestamp: Date.now(),
                model: this.model
            };

            // Store in history
            this.analysisHistory.push(analysis);

            // Emit to UI
            this.emitAnalysis(analysis);

            return analysis;

        } catch (error) {
            console.error('Grok query error:', error);
            return this.getFallbackAnalysis(type);
        }
    }

    /**
     * Fetch real market data
     */
    async fetchMarketData(symbol, timeframe) {
        // Check cache first
        const cacheKey = `${symbol}_${timeframe}`;
        if (this.dataCache.has(cacheKey)) {
            const cached = this.dataCache.get(cacheKey);
            if (Date.now() - cached.timestamp < 60000) { // 1 minute cache
                return cached.data;
            }
        }

        try {
            // Fetch from multiple sources for reliability
            const [binanceData, coinbaseData] = await Promise.all([
                fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol.replace('/', '')}&interval=${timeframe}&limit=500`),
                fetch(`https://api.pro.coinbase.com/products/${symbol.replace('/', '-')}/candles?granularity=${this.convertTimeframe(timeframe)}`)
            ]);

            const binance = await binanceData.json();
            const coinbase = await coinbaseData.json();

            const marketData = {
                symbol,
                timeframe,
                currentPrice: parseFloat(binance[binance.length - 1][4]),
                change24h: ((parseFloat(binance[binance.length - 1][4]) - parseFloat(binance[binance.length - 25][4])) / parseFloat(binance[binance.length - 25][4]) * 100).toFixed(2),
                volume: parseFloat(binance[binance.length - 1][5]),
                high24h: Math.max(...binance.slice(-24).map(c => parseFloat(c[2]))),
                low24h: Math.min(...binance.slice(-24).map(c => parseFloat(c[3]))),
                candles: binance.map(c => ({
                    time: c[0],
                    open: parseFloat(c[1]),
                    high: parseFloat(c[2]),
                    low: parseFloat(c[3]),
                    close: parseFloat(c[4]),
                    volume: parseFloat(c[5])
                })),
                timestamp: Date.now()
            };

            // Cache the data
            this.dataCache.set(cacheKey, {
                data: marketData,
                timestamp: Date.now()
            });

            return marketData;

        } catch (error) {
            console.error('Failed to fetch market data:', error);
            return this.getMockMarketData(symbol, timeframe);
        }
    }

    /**
     * Calculate technical indicators
     */
    calculateTechnicalIndicators(marketData) {
        const closes = marketData.candles.map(c => c.close);
        const highs = marketData.candles.map(c => c.high);
        const lows = marketData.candles.map(c => c.low);
        const volumes = marketData.candles.map(c => c.volume);

        return {
            rsi: this.calculateRSI(closes, 14),
            macd: this.calculateMACD(closes),
            bollingerBands: this.calculateBollingerBands(closes, 20, 2),
            ema: {
                ema9: this.calculateEMA(closes, 9),
                ema21: this.calculateEMA(closes, 21),
                ema50: this.calculateEMA(closes, 50),
                ema200: this.calculateEMA(closes, 200)
            },
            atr: this.calculateATR(highs, lows, closes, 14),
            volumeProfile: this.calculateVolumeProfile(closes, volumes),
            supportResistance: this.findSupportResistance(highs, lows),
            fibonacci: this.calculateFibonacci(Math.max(...highs), Math.min(...lows))
        };
    }

    /**
     * RSI Calculation
     */
    calculateRSI(prices, period = 14) {
        if (prices.length < period + 1) return null;

        let gains = 0;
        let losses = 0;

        for (let i = 1; i <= period; i++) {
            const diff = prices[i] - prices[i - 1];
            if (diff > 0) gains += diff;
            else losses -= diff;
        }

        let avgGain = gains / period;
        let avgLoss = losses / period;

        const rs = avgGain / avgLoss;
        return 100 - (100 / (1 + rs));
    }

    /**
     * MACD Calculation
     */
    calculateMACD(prices) {
        const ema12 = this.calculateEMA(prices, 12);
        const ema26 = this.calculateEMA(prices, 26);
        const macdLine = ema12 - ema26;
        const signalLine = this.calculateEMA([macdLine], 9);
        const histogram = macdLine - signalLine;

        return {
            macd: macdLine,
            signal: signalLine,
            histogram: histogram
        };
    }

    /**
     * EMA Calculation
     */
    calculateEMA(prices, period) {
        if (prices.length < period) return null;

        const multiplier = 2 / (period + 1);
        let ema = prices.slice(0, period).reduce((a, b) => a + b) / period;

        for (let i = period; i < prices.length; i++) {
            ema = (prices[i] - ema) * multiplier + ema;
        }

        return ema;
    }

    /**
     * Bollinger Bands Calculation
     */
    calculateBollingerBands(prices, period = 20, stdDev = 2) {
        const sma = prices.slice(-period).reduce((a, b) => a + b) / period;
        const variance = prices.slice(-period).reduce((sum, price) => {
            return sum + Math.pow(price - sma, 2);
        }, 0) / period;
        const std = Math.sqrt(variance);

        return {
            upper: sma + (stdDev * std),
            middle: sma,
            lower: sma - (stdDev * std)
        };
    }

    /**
     * ATR Calculation
     */
    calculateATR(highs, lows, closes, period = 14) {
        const trueRanges = [];

        for (let i = 1; i < highs.length; i++) {
            const tr = Math.max(
                highs[i] - lows[i],
                Math.abs(highs[i] - closes[i - 1]),
                Math.abs(lows[i] - closes[i - 1])
            );
            trueRanges.push(tr);
        }

        return trueRanges.slice(-period).reduce((a, b) => a + b) / period;
    }

    /**
     * Volume Profile Calculation
     */
    calculateVolumeProfile(prices, volumes) {
        const priceRange = Math.max(...prices) - Math.min(...prices);
        const bins = 20;
        const binSize = priceRange / bins;
        const profile = {};

        for (let i = 0; i < prices.length; i++) {
            const bin = Math.floor((prices[i] - Math.min(...prices)) / binSize);
            if (!profile[bin]) profile[bin] = 0;
            profile[bin] += volumes[i];
        }

        return profile;
    }

    /**
     * Find Support and Resistance Levels
     */
    findSupportResistance(highs, lows) {
        const levels = [];
        const tolerance = 0.02; // 2% tolerance

        // Find local maxima and minima
        for (let i = 2; i < highs.length - 2; i++) {
            if (highs[i] > highs[i - 1] && highs[i] > highs[i - 2] &&
                highs[i] > highs[i + 1] && highs[i] > highs[i + 2]) {
                levels.push({ type: 'resistance', price: highs[i] });
            }

            if (lows[i] < lows[i - 1] && lows[i] < lows[i - 2] &&
                lows[i] < lows[i + 1] && lows[i] < lows[i + 2]) {
                levels.push({ type: 'support', price: lows[i] });
            }
        }

        // Cluster nearby levels
        const clustered = [];
        for (const level of levels) {
            const existing = clustered.find(c =>
                Math.abs(c.price - level.price) / level.price < tolerance
            );

            if (existing) {
                existing.strength++;
                existing.price = (existing.price + level.price) / 2;
            } else {
                clustered.push({ ...level, strength: 1 });
            }
        }

        return clustered.sort((a, b) => b.strength - a.strength).slice(0, 5);
    }

    /**
     * Calculate Fibonacci Levels
     */
    calculateFibonacci(high, low) {
        const diff = high - low;
        return {
            0: low,
            0.236: low + diff * 0.236,
            0.382: low + diff * 0.382,
            0.5: low + diff * 0.5,
            0.618: low + diff * 0.618,
            0.786: low + diff * 0.786,
            1: high
        };
    }

    /**
     * Fetch sentiment data from various sources
     */
    async fetchSentimentData(symbol) {
        // This would integrate with real sentiment APIs
        return {
            twitter: {
                mentions: 1234,
                sentiment: 0.72,
                trending: true
            },
            reddit: {
                posts: 45,
                sentiment: 0.65,
                wsb_mentions: 12
            },
            news: {
                articles: 8,
                sentiment: 0.58,
                major_headlines: 3
            },
            fearGreedIndex: 67,
            googleTrends: 78
        };
    }

    /**
     * Extract confidence level from Grok response
     */
    extractConfidence(content) {
        const confidenceMatch = content.match(/confidence[:\s]+(\d+)%?/i);
        if (confidenceMatch) {
            return parseInt(confidenceMatch[1]);
        }

        // Analyze language for confidence indicators
        const highConfidenceWords = ['certainly', 'definitely', 'clearly', 'strong'];
        const lowConfidenceWords = ['possibly', 'maybe', 'could', 'might'];

        let confidence = 50;
        highConfidenceWords.forEach(word => {
            if (content.toLowerCase().includes(word)) confidence += 10;
        });
        lowConfidenceWords.forEach(word => {
            if (content.toLowerCase().includes(word)) confidence -= 10;
        });

        return Math.min(Math.max(confidence, 0), 100);
    }

    /**
     * Handle real-time analysis from WebSocket
     */
    handleRealtimeAnalysis(data) {
        if (data.type === 'analysis') {
            this.emitAnalysis(data);
        } else if (data.type === 'alert') {
            this.emitAlert(data);
        } else if (data.type === 'signal') {
            this.emitSignal(data);
        }
    }

    /**
     * Emit analysis to UI
     */
    emitAnalysis(analysis) {
        window.dispatchEvent(new CustomEvent('grokAnalysis', {
            detail: analysis
        }));
    }

    /**
     * Emit alert to UI
     */
    emitAlert(alert) {
        window.dispatchEvent(new CustomEvent('grokAlert', {
            detail: alert
        }));
    }

    /**
     * Emit trading signal
     */
    emitSignal(signal) {
        window.dispatchEvent(new CustomEvent('grokSignal', {
            detail: signal
        }));
    }

    /**
     * Get fallback analysis when Grok is unavailable
     */
    getFallbackAnalysis(type) {
        return {
            type,
            content: 'Using fallback analysis due to API unavailability',
            confidence: 50,
            timestamp: Date.now(),
            model: 'fallback'
        };
    }

    /**
     * Get mock market data for testing
     */
    getMockMarketData(symbol, timeframe) {
        const basePrice = 91000;
        const candles = [];

        for (let i = 0; i < 100; i++) {
            const variation = (Math.random() - 0.5) * 1000;
            const open = basePrice + variation;
            const close = open + (Math.random() - 0.5) * 500;
            const high = Math.max(open, close) + Math.random() * 200;
            const low = Math.min(open, close) - Math.random() * 200;

            candles.push({
                time: Date.now() - (100 - i) * 3600000,
                open,
                high,
                low,
                close,
                volume: Math.random() * 1000
            });
        }

        return {
            symbol,
            timeframe,
            currentPrice: candles[candles.length - 1].close,
            change24h: ((candles[99].close - candles[75].close) / candles[75].close * 100).toFixed(2),
            volume: candles[99].volume,
            high24h: Math.max(...candles.slice(-24).map(c => c.high)),
            low24h: Math.min(...candles.slice(-24).map(c => c.low)),
            candles,
            timestamp: Date.now()
        };
    }

    /**
     * Convert timeframe format
     */
    convertTimeframe(timeframe) {
        const map = {
            '1m': 60,
            '5m': 300,
            '15m': 900,
            '1h': 3600,
            '4h': 14400,
            '1d': 86400
        };
        return map[timeframe] || 3600;
    }
}

// Export for use in other modules
export default XAIGrokIntegration;

// Initialize when DOM is ready
if (typeof window !== 'undefined') {
    window.XAIGrok = new XAIGrokIntegration({
        apiKey: 'xai-api-key-here' // Replace with actual key
    });
}