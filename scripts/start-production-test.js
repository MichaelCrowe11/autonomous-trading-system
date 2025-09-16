#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { productionTestConfig, validateProductionTestConfig } from '../config/production-test.config.js';
import dotenv from 'dotenv';
import chalk from 'chalk';
import inquirer from 'inquirer';

// Load environment variables
dotenv.config();

class ProductionTestManager {
    constructor() {
        this.config = productionTestConfig;
        this.startTime = Date.now();
        this.checksPassed = false;
    }

    async runPreflightChecks() {
        console.log(chalk.blue('\n🔍 Running Pre-flight Checks...\n'));

        const checks = {
            apiKeys: this.checkAPIKeys(),
            config: this.validateConfig(),
            capital: this.checkCapitalLimits(),
            monitoring: this.checkMonitoring(),
            safety: this.checkSafetyFeatures()
        };

        let allPassed = true;

        for (const [check, result] of Object.entries(checks)) {
            if (result.passed) {
                console.log(chalk.green(`✅ ${check}: ${result.message}`));
            } else {
                console.log(chalk.red(`❌ ${check}: ${result.message}`));
                allPassed = false;
            }
        }

        this.checksPassed = allPassed;
        return allPassed;
    }

    checkAPIKeys() {
        const required = ['OPENAI_API_KEY'];
        const exchangeKeys = {
            coinbase: ['COINBASE_API_KEY', 'COINBASE_SECRET'],
            binance: ['BINANCE_API_KEY', 'BINANCE_SECRET'],
            kraken: ['KRAKEN_API_KEY', 'KRAKEN_SECRET']
        };

        // Check OpenAI key
        if (!process.env.OPENAI_API_KEY) {
            return { passed: false, message: 'OpenAI API key missing' };
        }

        // Check exchange keys based on config
        const exchange = this.config.api.exchange;
        const keys = exchangeKeys[exchange];

        if (!keys) {
            return { passed: false, message: `Unknown exchange: ${exchange}` };
        }

        for (const key of keys) {
            if (!process.env[key]) {
                return { passed: false, message: `${key} missing for ${exchange}` };
            }
        }

        return { passed: true, message: 'All required API keys present' };
    }

    validateConfig() {
        const validation = validateProductionTestConfig();

        if (!validation.valid) {
            return {
                passed: false,
                message: `Config errors: ${validation.errors.join(', ')}`
            };
        }

        return { passed: true, message: 'Configuration validated' };
    }

    checkCapitalLimits() {
        const { initialCapital, maxTotalCapital } = this.config;

        if (initialCapital > 100) {
            return {
                passed: false,
                message: `Initial capital $${initialCapital} exceeds recommended $100 for testing`
            };
        }

        return {
            passed: true,
            message: `Capital limits: $${initialCapital} initial, $${maxTotalCapital} max`
        };
    }

    checkMonitoring() {
        if (!this.config.monitoring.enabled) {
            return { passed: false, message: 'Monitoring is disabled' };
        }

        // Check if monitoring server is accessible
        const monitoringPort = process.env.MONITORING_PORT || 3001;

        return {
            passed: true,
            message: `Monitoring enabled on port ${monitoringPort}`
        };
    }

    checkSafetyFeatures() {
        const safety = [];

        if (this.config.circuitBreaker.enabled) {
            safety.push('Circuit breaker');
        }

        if (this.config.stopLossPercent <= 0.02) {
            safety.push('Tight stop loss');
        }

        if (this.config.maxOpenPositions === 1) {
            safety.push('Single position limit');
        }

        if (this.config.safety.emergencyShutdown.enabled) {
            safety.push('Emergency shutdown');
        }

        if (safety.length < 4) {
            return {
                passed: false,
                message: `Only ${safety.length}/4 safety features enabled`
            };
        }

        return {
            passed: true,
            message: `All safety features active: ${safety.join(', ')}`
        };
    }

    async confirmStart() {
        console.log(chalk.yellow('\n⚠️  PRODUCTION TEST WARNING ⚠️'));
        console.log(chalk.white(`
This will start REAL trading with the following parameters:
- Initial Capital: $${this.config.initialCapital}
- Maximum Risk: $${this.config.initialCapital * this.config.maxDrawdown}
- Trading Pair: ${this.config.symbols.join(', ')}
- Stop Loss: ${this.config.stopLossPercent * 100}%
- Max Position Size: ${this.config.maxPositionSize * 100}%
        `));

        const { confirm } = await inquirer.prompt([
            {
                type: 'confirm',
                name: 'confirm',
                message: 'Do you want to proceed with REAL MONEY trading?',
                default: false
            }
        ]);

        return confirm;
    }

    async createTestSession() {
        const sessionId = `test_${Date.now()}`;
        const sessionFile = path.join(process.cwd(), 'logs', `session_${sessionId}.json`);

        const session = {
            id: sessionId,
            startTime: this.startTime,
            config: this.config,
            environment: {
                node: process.version,
                platform: process.platform,
                exchange: this.config.api.exchange
            },
            status: 'running'
        };

        // Ensure logs directory exists
        const logsDir = path.join(process.cwd(), 'logs');
        if (!fs.existsSync(logsDir)) {
            fs.mkdirSync(logsDir, { recursive: true });
        }

        fs.writeFileSync(sessionFile, JSON.stringify(session, null, 2));

        return sessionId;
    }

    async startTradingSystem() {
        console.log(chalk.green('\n🚀 Starting Production Test Trading System...\n'));

        // Create test session
        const sessionId = await this.createTestSession();
        console.log(chalk.blue(`Session ID: ${sessionId}`));

        // Start monitoring server first
        console.log(chalk.blue('Starting monitoring server...'));
        const monitoringProcess = await this.startMonitoring();

        // Wait for monitoring to be ready
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Start main trading system
        console.log(chalk.blue('Starting trading engine...'));
        const tradingProcess = await this.startTrading(sessionId);

        // Display status
        this.displayStatus(sessionId);

        return {
            sessionId,
            monitoring: monitoringProcess,
            trading: tradingProcess
        };
    }

    async startMonitoring() {
        const { spawn } = await import('child_process');

        const monitoringProcess = spawn('node', [
            path.join(process.cwd(), 'src', 'monitoring-server.js')
        ], {
            env: {
                ...process.env,
                PRODUCTION_TEST: 'true',
                CONFIG_FILE: 'production-test.config.js'
            }
        });

        monitoringProcess.stdout.on('data', (data) => {
            console.log(chalk.gray(`[Monitor] ${data}`));
        });

        monitoringProcess.stderr.on('data', (data) => {
            console.error(chalk.red(`[Monitor Error] ${data}`));
        });

        return monitoringProcess;
    }

    async startTrading(sessionId) {
        const { spawn } = await import('child_process');

        const tradingProcess = spawn('node', [
            path.join(process.cwd(), 'src', 'index.js')
        ], {
            env: {
                ...process.env,
                PRODUCTION_TEST: 'true',
                SESSION_ID: sessionId,
                CONFIG_FILE: 'production-test.config.js',
                INITIAL_CAPITAL: this.config.initialCapital.toString(),
                MAX_POSITIONS: this.config.maxOpenPositions.toString()
            }
        });

        tradingProcess.stdout.on('data', (data) => {
            console.log(chalk.white(`[Trading] ${data}`));
        });

        tradingProcess.stderr.on('data', (data) => {
            console.error(chalk.red(`[Trading Error] ${data}`));
        });

        return tradingProcess;
    }

    displayStatus(sessionId) {
        console.log(chalk.green('\n' + '='.repeat(50)));
        console.log(chalk.green.bold('PRODUCTION TEST TRADING SYSTEM ACTIVE'));
        console.log(chalk.green('='.repeat(50)));
        console.log(chalk.white(`
📊 Monitoring Dashboard: http://localhost:${process.env.MONITORING_PORT || 3001}
📁 Session ID: ${sessionId}
💰 Initial Capital: $${this.config.initialCapital}
🎯 Trading Pair: ${this.config.symbols.join(', ')}
⏱️  Test Duration: ${this.config.testPhase.duration / 3600000} hours

${chalk.yellow('Commands:')}
- Press Ctrl+C to stop trading
- Check logs in: ./logs/session_${sessionId}.json
- View real-time updates at the monitoring dashboard

${chalk.red('⚠️  IMPORTANT:')}
- This is REAL MONEY trading
- Monitor closely for the first hour
- Emergency stop: Ctrl+C or kill process
        `));
        console.log(chalk.green('='.repeat(50) + '\n'));
    }

    async handleShutdown(processes) {
        console.log(chalk.yellow('\n🛑 Shutting down trading system...'));

        // Stop trading first
        if (processes.trading) {
            processes.trading.kill('SIGTERM');
            console.log(chalk.blue('Trading engine stopped'));
        }

        // Then stop monitoring
        if (processes.monitoring) {
            setTimeout(() => {
                processes.monitoring.kill('SIGTERM');
                console.log(chalk.blue('Monitoring server stopped'));
            }, 1000);
        }

        // Generate summary report
        await this.generateSummaryReport();

        console.log(chalk.green('\n✅ Shutdown complete'));
        process.exit(0);
    }

    async generateSummaryReport() {
        const duration = (Date.now() - this.startTime) / 1000;
        const hours = Math.floor(duration / 3600);
        const minutes = Math.floor((duration % 3600) / 60);

        console.log(chalk.blue('\n📈 Session Summary:'));
        console.log(chalk.white(`Duration: ${hours}h ${minutes}m`));
        console.log(chalk.white(`Check detailed logs in ./logs/ directory`));
    }
}

// Main execution
async function main() {
    const manager = new ProductionTestManager();

    // ASCII Art Header
    console.log(chalk.cyan(`
╔══════════════════════════════════════════════════╗
║     AUTONOMOUS TRADING SYSTEM - PRODUCTION TEST  ║
║              💰 REAL MONEY TRADING 💰            ║
╚══════════════════════════════════════════════════╝
    `));

    // Run preflight checks
    const checksPass = await manager.runPreflightChecks();

    if (!checksPass) {
        console.log(chalk.red('\n❌ Pre-flight checks failed. Please fix the issues above.'));
        process.exit(1);
    }

    // Confirm with user
    const confirmed = await manager.confirmStart();

    if (!confirmed) {
        console.log(chalk.yellow('\n⚠️  Production test cancelled by user'));
        process.exit(0);
    }

    // Start the system
    const processes = await manager.startTradingSystem();

    // Handle graceful shutdown
    process.on('SIGINT', () => manager.handleShutdown(processes));
    process.on('SIGTERM', () => manager.handleShutdown(processes));
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    main().catch(error => {
        console.error(chalk.red('Fatal error:'), error);
        process.exit(1);
    });
}

export default ProductionTestManager;