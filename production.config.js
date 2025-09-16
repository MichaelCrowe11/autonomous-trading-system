/**
 * Production Configuration
 * Complete trading system with all features enabled
 */

export const productionConfig = {
    // System Mode
    mode: 'PRODUCTION',
    version: '2.0.0',

    // Trading Configuration
    trading: {
        enabled: true,
        testMode: false,
        initialCapital: 60,
        maxCapital: 1000,

        // Enhanced with wallet trading
        enableWalletTrading: true,
        enableDEXTrading: true,
        enableCEXTrading: true,

        symbols: ['BTC/USDT', 'ETH/USDT', 'SOL/USDT'],

        // Risk Management
        risk: {
            maxDrawdown: 0.05,
            maxPositionSize: 0.10,
            maxDailyLoss: 0.03,
            maxOpenPositions: 3,
            stopLossPercent: 0.01,
            takeProfitPercent: 0.03,
            trailingStopPercent: 0.015,
            minConfidence: 0.75
        },

        // Circuit Breaker
        circuitBreaker: {
            enabled: true,
            maxFailures: 3,
            cooldownPeriod: 1800000,
            maxDrawdownTrigger: 0.04,
            consecutiveLossesTrigger: 3
        }
    },

    // AI Configuration
    ai: {
        enabled: true,

        // XAI Grok
        xai: {
            enabled: true,
            model: 'grok-beta',
            temperature: 0.7,
            maxTokens: 1000,
            analysisInterval: 300000 // 5 minutes
        },

        // OpenAI Fallback
        openai: {
            enabled: true,
            model: 'gpt-4',
            temperature: 0.7
        },

        // Analysis Types
        analysis: {
            technical: true,
            sentiment: true,
            onChain: true,
            patterns: true,
            risk: true
        }
    },

    // Wallet Integration
    wallet: {
        enabled: true,

        // Supported Wallets
        wallets: {
            metamask: true,
            walletconnect: true,
            coinbase: true,
            binance: true,
            hardware: true
        },

        // Networks
        networks: {
            ethereum: true,
            bsc: true,
            polygon: true,
            arbitrum: true,
            optimism: true,
            avalanche: true,
            base: true
        },

        // DEX Configuration
        dex: {
            uniswap: {
                enabled: true,
                router: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
                slippage: 0.5
            },
            pancakeswap: {
                enabled: true,
                router: '0x10ED43C718714eb63d5aA57B78B54704E256024E',
                slippage: 0.5
            },
            sushiswap: {
                enabled: true,
                router: '0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F',
                slippage: 0.5
            }
        }
    },

    // UI Configuration
    ui: {
        enabled: true,
        theme: 'dark',

        // Design Psychology
        psychology: {
            colorScheme: 'trust',
            animations: true,
            microInteractions: true,
            progressiveDisclosure: true
        },

        // Features
        features: {
            advancedCharts: true,
            realTimeData: true,
            aiInsights: true,
            walletConnect: true,
            orderBook: true,
            tradingView: true,
            socialSentiment: true
        },

        // Performance
        performance: {
            lazyLoading: true,
            caching: true,
            compression: true,
            cdn: true
        }
    },

    // Data Sources
    data: {
        // Exchanges
        exchanges: {
            binance: {
                enabled: true,
                websocket: true,
                rest: true
            },
            coinbase: {
                enabled: true,
                websocket: true,
                rest: true
            },
            kraken: {
                enabled: true,
                websocket: false,
                rest: true
            }
        },

        // On-Chain Data
        onChain: {
            enabled: true,
            providers: ['infura', 'alchemy', 'quicknode'],
            metrics: ['volume', 'tvl', 'holders', 'whales']
        },

        // External Data
        external: {
            newsAPI: true,
            twitterAPI: true,
            redditAPI: true,
            googleTrends: true,
            fearGreedIndex: true
        }
    },

    // Monitoring & Alerts
    monitoring: {
        enabled: true,

        // Metrics
        metrics: {
            performance: true,
            errors: true,
            trades: true,
            api: true,
            system: true
        },

        // Alerts
        alerts: {
            email: true,
            sms: false,
            webhook: true,
            pushNotification: true
        },

        // Thresholds
        thresholds: {
            errorRate: 0.01,
            responseTime: 1000,
            cpuUsage: 80,
            memoryUsage: 85,
            profitTarget: 0.02,
            lossLimit: 0.03
        }
    },

    // Security
    security: {
        // API Security
        api: {
            rateLimit: true,
            authentication: true,
            encryption: true,
            cors: {
                enabled: true,
                origins: ['https://crypto-trading-bot-14904.fly.dev']
            }
        },

        // Wallet Security
        wallet: {
            requireSignature: true,
            whitelistAddresses: true,
            maxTransactionValue: 1000,
            confirmations: 2
        },

        // Data Security
        data: {
            encryption: true,
            backup: true,
            retention: 30 // days
        }
    },

    // Database
    database: {
        type: 'postgresql',

        // Fly.io Postgres
        connection: {
            host: process.env.DATABASE_HOST,
            port: 5432,
            database: 'trading_system',
            user: process.env.DATABASE_USER,
            password: process.env.DATABASE_PASSWORD,
            ssl: true
        },

        // Collections
        collections: {
            trades: true,
            positions: true,
            analysis: true,
            metrics: true,
            alerts: true,
            users: true
        }
    },

    // Performance
    performance: {
        // Caching
        cache: {
            redis: true,
            memory: true,
            ttl: 300 // seconds
        },

        // Optimization
        optimization: {
            compression: true,
            minification: true,
            bundling: true,
            treeshaking: true
        },

        // Scaling
        scaling: {
            autoScale: true,
            minInstances: 1,
            maxInstances: 5,
            targetCPU: 70
        }
    },

    // Logging
    logging: {
        level: 'info',

        // Outputs
        outputs: {
            console: true,
            file: true,
            database: true,
            external: 'datadog'
        },

        // Categories
        categories: {
            trading: 'debug',
            api: 'info',
            wallet: 'info',
            ai: 'debug',
            error: 'error'
        }
    },

    // Deployment
    deployment: {
        platform: 'fly.io',
        region: 'iad',

        // Resources
        resources: {
            cpu: 'shared-cpu-1x',
            memory: '256mb',
            disk: '3gb'
        },

        // Networking
        networking: {
            ipv4: true,
            ipv6: true,
            ssl: true,
            http2: true
        },

        // Domains
        domains: [
            'crypto-trading-bot-14904.fly.dev',
            'api.crypto-trading-bot-14904.fly.dev'
        ]
    }
};

// Environment validation
export function validateEnvironment() {
    const required = [
        'OPENAI_API_KEY',
        'COINBASE_API_KEY',
        'COINBASE_SECRET',
        'INITIAL_CAPITAL'
    ];

    const optional = [
        'XAI_API_KEY',
        'BINANCE_API_KEY',
        'INFURA_ID',
        'ETHERSCAN_API_KEY',
        'DATABASE_HOST',
        'DATABASE_USER',
        'DATABASE_PASSWORD'
    ];

    const missing = required.filter(key => !process.env[key]);

    if (missing.length > 0) {
        console.warn(`Missing required environment variables: ${missing.join(', ')}`);
        return false;
    }

    // Check optional and provide warnings
    const missingOptional = optional.filter(key => !process.env[key]);
    if (missingOptional.length > 0) {
        console.info(`Optional features disabled (missing keys): ${missingOptional.join(', ')}`);
    }

    return true;
}

export default productionConfig;