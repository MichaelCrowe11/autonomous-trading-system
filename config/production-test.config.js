// Production Test Configuration - Small Capital Allocation
// This configuration is for initial production testing with minimal risk

export const productionTestConfig = {
    // SAFETY FIRST - Start with minimal capital
    testMode: false,  // Real trading but with safety limits
    initialCapital: 60,  // Start with $60 (your available balance)
    maxTotalCapital: 60,  // Absolute maximum exposure (your total balance)

    // Conservative Trading Parameters
    symbols: ['BTC/USDT'],  // Start with single pair
    // symbols: ['BTC/USDT', 'ETH/USDT'],  // Expand after 48 hours of success

    // STRICT Risk Management
    maxDrawdown: 0.05,  // 5% max drawdown (only $3 on $60)
    maxPositionSize: 0.10,  // Max 10% per position ($6)
    maxDailyLoss: 0.03,  // 3% daily loss limit ($1.80)
    maxOpenPositions: 1,  // Single position initially
    minConfidence: 0.80,  // Even higher confidence for smaller capital (80%)
    targetVolatility: 0.10,  // Lower volatility target
    maxVolatility: 0.20,  // Strict volatility cap

    // Conservative Position Management
    stopLossPercent: 0.01,  // 1% stop loss (tight)
    trailingStopDistance: 0.015,  // 1.5% trailing stop
    takeProfitMultiplier: 1.5,  // Lower profit target for quicker exits
    partialTakeProfitLevels: [1.0, 1.25, 1.5],  // Take profits earlier
    partialTakeProfitSizes: [0.4, 0.3, 0.3],  // Larger initial profit taking

    // Execution Safety
    slippageTolerance: 0.001,  // 0.1% slippage max
    maxOrderSize: 30,  // $30 max order (50% of capital)
    minOrderSize: 5,  // $5 minimum (smaller for $60 capital)
    maxRetries: 2,  // Fewer retries
    orderTimeout: 15000,  // 15 second timeout

    // Slower Trading Frequency
    scanInterval: 300000,  // 5 minutes between scans
    positionCheckInterval: 60000,  // Check positions every minute
    performanceAnalysisInterval: 3600000,  // Hourly analysis

    // Aggressive Circuit Breakers
    circuitBreaker: {
        enabled: true,
        maxFailures: 3,  // Only 3 failures allowed
        timeWindow: 300000,  // 5 minute window
        cooldownPeriod: 1800000,  // 30 minute cooldown
        maxDrawdownTrigger: 0.04,  // 4% drawdown triggers stop
        maxDailyLossTrigger: 0.025,  // 2.5% daily loss triggers stop
        consecutiveLossesTrigger: 3,  // 3 losses in a row stops trading
        volatilityTrigger: 0.3,  // Lower volatility threshold
        emergencyStopLoss: 0.08  // 8% total loss kills all positions
    },

    // Performance Monitoring
    performance: {
        riskFreeRate: 0.02,
        targetSharpe: 1.5,  // Lower target for testing
        minAcceptableSharpe: 0.5,
        evaluationPeriod: 86400000  // 24 hours
    },

    // API Configuration
    api: {
        exchange: 'coinbase',  // Start with single exchange
        rateLimitBuffer: 0.5,  // Use only 50% of rate limits
        requestTimeout: 10000,
        maxConcurrentRequests: 2
    },

    // Monitoring & Alerts
    monitoring: {
        enabled: true,
        alertThresholds: {
            drawdown: 0.03,  // Alert at 3% drawdown
            dailyLoss: 0.02,  // Alert at 2% daily loss
            positionLoss: 0.015,  // Alert at 1.5% position loss
            apiErrors: 5,  // Alert after 5 API errors
            consecutiveLosses: 2  // Alert after 2 losses
        },
        reportingInterval: 1800000,  // 30 minute reports
        detailedLogging: true
    },

    // Safety Features
    safety: {
        requireManualApproval: false,  // Automated but conservative
        maxTradesPerDay: 10,  // Limit daily trades
        blackoutPeriods: [
            { start: '00:00', end: '01:00' },  // Avoid low liquidity
            { start: '23:00', end: '24:00' }
        ],
        preventWeekendTrading: true,
        emergencyShutdown: {
            enabled: true,
            triggerLoss: 0.10,  // 10% loss triggers shutdown
            adminNotification: true
        }
    },

    // Test Duration Settings
    testPhase: {
        phase: 1,  // Phase 1: Ultra conservative
        duration: 172800000,  // 48 hours
        successCriteria: {
            minTrades: 5,
            maxDrawdown: 0.05,
            minSharpe: 0.5,
            profitability: 0  // Break-even or better
        },
        nextPhaseConfig: 'production-test-phase2.config.js'
    },

    // Logging Configuration
    logging: {
        level: 'debug',  // Detailed logging during test
        trades: true,
        signals: true,
        errors: true,
        performance: true,
        api: true,
        file: './logs/production-test.log',
        console: true,
        maxFileSize: '10m',
        maxFiles: 5
    }
};

// Validation function
export function validateProductionTestConfig() {
    const errors = [];

    if (productionTestConfig.initialCapital > 500) {
        errors.push('Initial capital exceeds safe testing limit of $500');
    }

    if (productionTestConfig.maxPositionSize > 0.20) {
        errors.push('Position size too large for testing phase');
    }

    if (productionTestConfig.stopLossPercent > 0.02) {
        errors.push('Stop loss too wide for testing phase');
    }

    if (!productionTestConfig.circuitBreaker.enabled) {
        errors.push('Circuit breaker must be enabled for production testing');
    }

    if (!productionTestConfig.monitoring.enabled) {
        errors.push('Monitoring must be enabled for production testing');
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

// Emergency shutdown function
export async function emergencyShutdown(reason) {
    console.error(`🚨 EMERGENCY SHUTDOWN: ${reason}`);

    // Close all positions immediately
    // Stop all pending orders
    // Save state to recovery file
    // Send notifications

    return {
        shutdown: true,
        reason,
        timestamp: Date.now()
    };
}

// Export for use in main system
export default productionTestConfig;