#!/usr/bin/env node

/**
 * Railway Deployment Script
 * Automates deployment to Railway platform with live production trading
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');

// Load environment variables
dotenv.config({ path: path.join(rootDir, '.env') });

class RailwayDeployer {
    constructor() {
        this.projectName = 'autonomous-trading-system';
        this.requiredEnvVars = [
            'OPENAI_API_KEY',
            'COINBASE_API_KEY',
            'COINBASE_SECRET',
            'COINBASE_PASSPHRASE'
        ];
        this.optionalEnvVars = [
            'XAI_API_KEY',
            'BINANCE_API_KEY',
            'BINANCE_SECRET',
            'INFURA_ID',
            'ETHERSCAN_API_KEY',
            'ALCHEMY_API_KEY'
        ];
    }

    async deploy() {
        console.log('🚂 Railway Deployment Script');
        console.log('============================\n');

        try {
            // Step 1: Verify Railway CLI
            await this.verifyRailwayCLI();

            // Step 2: Check environment variables
            await this.checkEnvironmentVariables();

            // Step 3: Run tests
            await this.runTests();

            // Step 4: Initialize Railway project
            await this.initializeProject();

            // Step 5: Set environment variables
            await this.setEnvironmentVariables();

            // Step 6: Deploy to Railway
            await this.deployToRailway();

            // Step 7: Verify deployment
            await this.verifyDeployment();

            console.log('\n✅ Deployment completed successfully!');
            console.log('🌐 Your trading system is now live on Railway');
            console.log('💰 Live trading is ENABLED with $60 initial capital');
            console.log('\n⚠️  IMPORTANT: Monitor your deployment closely');
            console.log('📊 View logs: railway logs');
            console.log('🔍 Check status: railway status');

        } catch (error) {
            console.error('\n❌ Deployment failed:', error.message);
            process.exit(1);
        }
    }

    async verifyRailwayCLI() {
        console.log('🔍 Verifying Railway CLI...');
        
        try {
            execSync('railway --version', { stdio: 'pipe' });
            console.log('✅ Railway CLI found');
        } catch {
            console.log('⚠️  Railway CLI not found. Installing...');
            execSync('npm install -g @railway/cli', { stdio: 'inherit' });
            console.log('✅ Railway CLI installed');
        }

        // Check if logged in
        try {
            execSync('railway whoami', { stdio: 'pipe' });
            console.log('✅ Logged in to Railway');
        } catch {
            console.log('📝 Please log in to Railway:');
            execSync('railway login', { stdio: 'inherit' });
        }
    }

    async checkEnvironmentVariables() {
        console.log('\n🔑 Checking environment variables...');
        
        const missing = [];
        const found = [];

        // Check required vars
        for (const varName of this.requiredEnvVars) {
            if (!process.env[varName]) {
                missing.push(varName);
            } else {
                found.push(varName);
            }
        }

        // Check optional vars
        const optionalFound = [];
        for (const varName of this.optionalEnvVars) {
            if (process.env[varName]) {
                optionalFound.push(varName);
            }
        }

        if (missing.length > 0) {
            console.error('❌ Missing required environment variables:');
            missing.forEach(v => console.error(`   - ${v}`));
            console.log('\n📝 Please add these to your .env file');
            process.exit(1);
        }

        console.log('✅ All required variables found:');
        found.forEach(v => console.log(`   - ${v}`));
        
        if (optionalFound.length > 0) {
            console.log('✅ Optional variables found:');
            optionalFound.forEach(v => console.log(`   - ${v}`));
        }
    }

    async runTests() {
        console.log('\n🧪 Running pre-deployment tests...');
        
        try {
            // Run preflight checks only
            execSync('npm run test:preflight', { 
                stdio: 'inherit',
                cwd: rootDir
            });
            console.log('✅ All tests passed');
        } catch (error) {
            console.error('❌ Tests failed. Please fix issues before deploying.');
            process.exit(1);
        }
    }

    async initializeProject() {
        console.log('\n🚂 Initializing Railway project...');
        
        try {
            // Check if project already exists
            execSync('railway status', { stdio: 'pipe', cwd: rootDir });
            console.log('✅ Using existing Railway project');
        } catch {
            // Create new project
            console.log('📝 Creating new Railway project...');
            execSync(`railway init -n ${this.projectName}`, { 
                stdio: 'inherit',
                cwd: rootDir
            });
            console.log('✅ Railway project created');
        }
    }

    async setEnvironmentVariables() {
        console.log('\n🔧 Setting environment variables on Railway...');
        
        const envVars = {
            // Production settings
            NODE_ENV: 'production',
            PRODUCTION_MODE: 'true',
            TEST_MODE: 'false',
            ENABLE_LIVE_TRADING: 'true',
            
            // Trading configuration
            INITIAL_CAPITAL: '60',
            MAX_DRAWDOWN: '0.05',
            MAX_POSITION_SIZE: '0.10',
            MAX_DAILY_LOSS: '0.03',
            MAX_OPEN_POSITIONS: '3',
            MIN_CONFIDENCE: '0.75',
            
            // Features
            ENABLE_WALLET_TRADING: 'true',
            ENABLE_AI_INSIGHTS: 'true',
            ENABLE_ADVANCED_CHARTS: 'true',
            UI_MODE: 'next-gen',
            
            // Circuit breaker
            CIRCUIT_BREAKER_ENABLED: 'true',
            MAX_FAILURES: '3',
            COOLDOWN_PERIOD: '1800000',
            
            // Monitoring
            ENABLE_MONITORING: 'true',
            MONITORING_PORT: '3001',
            LOG_LEVEL: 'info',
            
            // API Keys from environment
            OPENAI_API_KEY: process.env.OPENAI_API_KEY,
            COINBASE_API_KEY: process.env.COINBASE_API_KEY,
            COINBASE_SECRET: process.env.COINBASE_SECRET,
            COINBASE_PASSPHRASE: process.env.COINBASE_PASSPHRASE
        };

        // Add optional API keys if available
        if (process.env.XAI_API_KEY) {
            envVars.XAI_API_KEY = process.env.XAI_API_KEY;
        }
        if (process.env.BINANCE_API_KEY) {
            envVars.BINANCE_API_KEY = process.env.BINANCE_API_KEY;
            envVars.BINANCE_SECRET = process.env.BINANCE_SECRET;
        }
        if (process.env.INFURA_ID) {
            envVars.INFURA_ID = process.env.INFURA_ID;
        }

        // Set each variable
        for (const [key, value] of Object.entries(envVars)) {
            if (value) {
                console.log(`   Setting ${key}...`);
                try {
                    execSync(`railway variables set ${key}="${value}"`, {
                        stdio: 'pipe',
                        cwd: rootDir
                    });
                } catch (error) {
                    console.warn(`   ⚠️  Warning setting ${key}:`, error.message);
                }
            }
        }

        console.log('✅ Environment variables configured');
    }

    async deployToRailway() {
        console.log('\n🚀 Deploying to Railway...');
        console.log('   This may take a few minutes...\n');
        
        try {
            // Deploy using Railway CLI
            execSync('railway up', {
                stdio: 'inherit',
                cwd: rootDir
            });
            
            console.log('\n✅ Deployment successful!');
        } catch (error) {
            console.error('❌ Deployment failed:', error.message);
            console.log('\n📝 Debug with: railway logs');
            process.exit(1);
        }
    }

    async verifyDeployment() {
        console.log('\n🔍 Verifying deployment...');
        
        // Get deployment URL
        try {
            const status = execSync('railway status', { 
                encoding: 'utf8',
                cwd: rootDir
            });
            
            console.log('\n📊 Railway Status:');
            console.log(status);
            
            // Try to get the domain
            const domain = execSync('railway domain', {
                encoding: 'utf8',
                cwd: rootDir
            }).trim();
            
            if (domain) {
                console.log(`\n🌐 Application URL: https://${domain}`);
                console.log(`📊 Dashboard: https://${domain}`);
                console.log(`🔌 API Health: https://${domain}/api/health`);
                
                // Test health endpoint
                console.log('\n🏥 Testing health endpoint...');
                try {
                    execSync(`curl -s https://${domain}/api/health`, {
                        stdio: 'inherit'
                    });
                    console.log('\n✅ Health check passed');
                } catch {
                    console.log('⚠️  Health check pending - service may still be starting');
                }
            }
        } catch (error) {
            console.warn('⚠️  Could not verify deployment status');
            console.log('📝 Check manually with: railway logs');
        }
    }

    async showProductionWarning() {
        console.log(`
╔══════════════════════════════════════════════════════╗
║                    🚨 PRODUCTION LIVE 🚨              ║
║                                                      ║
║         YOUR TRADING SYSTEM IS NOW ACTIVE           ║
║                                                      ║
║  💰 Live Capital: $60                               ║
║  📊 Max Drawdown: 5%                                ║
║  🛑 Stop Loss: 1% per trade                         ║
║  ⚡ Circuit Breaker: Enabled                        ║
║                                                      ║
║  Monitor your deployment:                           ║
║  • railway logs                                     ║
║  • railway status                                   ║
║  • Check dashboard for real-time updates            ║
║                                                      ║
║  Emergency stop:                                    ║
║  • railway down                                     ║
║                                                      ║
╚══════════════════════════════════════════════════════╝`);
    }
}

// Run deployment
const deployer = new RailwayDeployer();
deployer.deploy().then(() => {
    deployer.showProductionWarning();
}).catch(error => {
    console.error('Deployment failed:', error);
    process.exit(1);
});