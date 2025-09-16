#!/usr/bin/env node

/**
 * Railway Production Startup Script
 * Manages all services for the autonomous trading system
 */

import { spawn } from 'child_process';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 8080;

// Service management
class RailwayServiceManager {
    constructor() {
        this.services = new Map();
        this.isProduction = process.env.NODE_ENV === 'production';
        this.isLiveTrading = process.env.ENABLE_LIVE_TRADING === 'true';
    }

    async start() {
        console.log('🚀 Starting Autonomous Trading System on Railway');
        console.log(`📊 Mode: ${this.isProduction ? 'PRODUCTION' : 'STAGING'}`);
        console.log(`💰 Live Trading: ${this.isLiveTrading ? 'ENABLED' : 'DISABLED'}`);
        console.log(`💵 Initial Capital: $${process.env.INITIAL_CAPITAL || 60}`);

        // Start services in order
        await this.startMonitoring();
        await this.startTradingEngine();
        await this.startWebServer();

        console.log('✅ All services started successfully');
        this.setupHealthCheck();
        this.setupGracefulShutdown();
    }

    async startMonitoring() {
        console.log('📊 Starting monitoring server...');

        const monitoringProcess = spawn('node', [
            path.join(__dirname, '../src/monitoring-server.js')
        ], {
            env: {
                ...process.env,
                PORT: process.env.MONITORING_PORT || 3001
            },
            stdio: 'inherit'
        });

        this.services.set('monitoring', monitoringProcess);

        monitoringProcess.on('error', (error) => {
            console.error('❌ Monitoring server error:', error);
        });

        // Wait for monitoring to be ready
        await new Promise(resolve => setTimeout(resolve, 3000));
    }

    async startTradingEngine() {
        console.log('🤖 Starting trading engine...');

        // Safety check for production
        if (this.isLiveTrading && this.isProduction) {
            console.log('⚠️  LIVE PRODUCTION TRADING ENABLED');
            console.log('💰 Trading with REAL MONEY');

            // Verify critical environment variables
            const required = [
                'OPENAI_API_KEY',
                'COINBASE_API_KEY',
                'COINBASE_SECRET'
            ];

            for (const key of required) {
                if (!process.env[key]) {
                    console.error(`❌ Missing required: ${key}`);
                    process.exit(1);
                }
            }
        }

        const tradingProcess = spawn('node', [
            path.join(__dirname, '../src/index.js')
        ], {
            env: {
                ...process.env,
                PRODUCTION_MODE: 'true',
                TEST_MODE: this.isLiveTrading ? 'false' : 'true'
            },
            stdio: 'inherit'
        });

        this.services.set('trading', tradingProcess);

        tradingProcess.on('error', (error) => {
            console.error('❌ Trading engine error:', error);
            // Restart trading engine after error
            setTimeout(() => this.restartService('trading'), 5000);
        });
    }

    async startWebServer() {
        console.log('🌐 Starting web server...');

        // Serve static files from next-gen-ui
        app.use(express.static(path.join(__dirname, '../next-gen-ui')));

        // Serve wallet integration
        app.use('/wallet', express.static(path.join(__dirname, '../wallet-integration')));

        // API proxy to monitoring server
        app.use('/api', (req, res) => {
            const monitoringPort = process.env.MONITORING_PORT || 3001;
            const target = `http://localhost:${monitoringPort}${req.url}`;

            // Simple proxy
            fetch(target, {
                method: req.method,
                headers: req.headers,
                body: req.method !== 'GET' ? JSON.stringify(req.body) : undefined
            })
            .then(response => response.json())
            .then(data => res.json(data))
            .catch(error => res.status(500).json({ error: error.message }));
        });

        // Health check endpoint
        app.get('/health', (req, res) => {
            const status = this.getSystemStatus();
            res.status(status.healthy ? 200 : 503).json(status);
        });

        // WebSocket proxy (if needed)
        app.get('/ws', (req, res) => {
            res.status(501).json({ message: 'WebSocket endpoint - connect directly to port 3001' });
        });

        // Default route
        app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, '../next-gen-ui/index.html'));
        });

        app.listen(PORT, () => {
            console.log(`🌐 Web server running on port ${PORT}`);
            console.log(`📊 Dashboard: http://localhost:${PORT}`);
            console.log(`🔌 API: http://localhost:${PORT}/api`);
        });
    }

    setupHealthCheck() {
        // Railway health check endpoint
        app.get('/api/health', (req, res) => {
            const health = this.getSystemStatus();

            if (health.healthy) {
                res.status(200).json({
                    status: 'healthy',
                    timestamp: Date.now(),
                    services: health.services,
                    trading: {
                        mode: this.isProduction ? 'production' : 'staging',
                        live: this.isLiveTrading,
                        capital: process.env.INITIAL_CAPITAL
                    }
                });
            } else {
                res.status(503).json({
                    status: 'unhealthy',
                    services: health.services,
                    errors: health.errors
                });
            }
        });
    }

    getSystemStatus() {
        const status = {
            healthy: true,
            services: {},
            errors: []
        };

        for (const [name, process] of this.services.entries()) {
            if (process && !process.killed) {
                status.services[name] = 'running';
            } else {
                status.services[name] = 'stopped';
                status.healthy = false;
                status.errors.push(`${name} service is not running`);
            }
        }

        return status;
    }

    async restartService(serviceName) {
        console.log(`🔄 Restarting ${serviceName}...`);

        const process = this.services.get(serviceName);
        if (process) {
            process.kill();
        }

        switch(serviceName) {
            case 'monitoring':
                await this.startMonitoring();
                break;
            case 'trading':
                await this.startTradingEngine();
                break;
        }
    }

    setupGracefulShutdown() {
        const shutdown = async (signal) => {
            console.log(`\n📛 Received ${signal}, shutting down gracefully...`);

            // Stop trading first to prevent new positions
            const tradingProcess = this.services.get('trading');
            if (tradingProcess) {
                console.log('🛑 Stopping trading engine...');
                tradingProcess.kill('SIGTERM');
            }

            // Wait for positions to close
            await new Promise(resolve => setTimeout(resolve, 3000));

            // Stop monitoring
            const monitoringProcess = this.services.get('monitoring');
            if (monitoringProcess) {
                console.log('🛑 Stopping monitoring...');
                monitoringProcess.kill('SIGTERM');
            }

            console.log('👋 Shutdown complete');
            process.exit(0);
        };

        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));
    }
}

// Production safety confirmation
async function confirmProduction() {
    if (process.env.NODE_ENV === 'production' && process.env.ENABLE_LIVE_TRADING === 'true') {
        console.log(`
╔══════════════════════════════════════════════════════╗
║                    ⚠️  WARNING ⚠️                     ║
║                                                      ║
║         LIVE PRODUCTION TRADING ENABLED             ║
║                                                      ║
║  Capital: $${process.env.INITIAL_CAPITAL || 60}                                   ║
║  This will trade with REAL MONEY                    ║
║                                                      ║
║  Safety Features:                                   ║
║  • Max Drawdown: 5%                                ║
║  • Stop Loss: 1% per trade                         ║
║  • Circuit Breaker: Active                         ║
║  • Daily Loss Limit: $${(process.env.INITIAL_CAPITAL * 0.03).toFixed(2)}                            ║
║                                                      ║
╚══════════════════════════════════════════════════════╝
        `);

        // In production, we proceed automatically
        // but log for audit trail
        console.log('🚀 Starting live production trading...');
    }
}

// Main execution
async function main() {
    await confirmProduction();

    const manager = new RailwayServiceManager();
    await manager.start();
}

// Start if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
    main().catch(error => {
        console.error('❌ Fatal error:', error);
        process.exit(1);
    });
}

export default RailwayServiceManager;