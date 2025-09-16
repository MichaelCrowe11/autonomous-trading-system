/**
 * Universal Crypto Wallet Connector
 * Supports multiple wallet types and blockchain networks
 */

import { ethers } from 'ethers';
import WalletConnectProvider from '@walletconnect/web3-provider';
import CoinbaseWalletSDK from '@coinbase/wallet-sdk';
import { Buffer } from 'buffer';

class WalletConnector {
    constructor() {
        this.provider = null;
        this.signer = null;
        this.address = null;
        this.chainId = null;
        this.walletType = null;
        this.balance = null;

        // Supported networks
        this.networks = {
            1: { name: 'Ethereum Mainnet', rpc: 'https://eth-mainnet.g.alchemy.com/v2/', currency: 'ETH' },
            56: { name: 'BSC Mainnet', rpc: 'https://bsc-dataseed.binance.org/', currency: 'BNB' },
            137: { name: 'Polygon', rpc: 'https://polygon-rpc.com/', currency: 'MATIC' },
            42161: { name: 'Arbitrum', rpc: 'https://arb1.arbitrum.io/rpc', currency: 'ETH' },
            10: { name: 'Optimism', rpc: 'https://mainnet.optimism.io', currency: 'ETH' },
            43114: { name: 'Avalanche', rpc: 'https://api.avax.network/ext/bc/C/rpc', currency: 'AVAX' },
            250: { name: 'Fantom', rpc: 'https://rpc.ftm.tools/', currency: 'FTM' },
            25: { name: 'Cronos', rpc: 'https://evm.cronos.org', currency: 'CRO' },
            8453: { name: 'Base', rpc: 'https://mainnet.base.org', currency: 'ETH' }
        };

        // DEX contracts
        this.dexContracts = {
            uniswapV3Router: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
            sushiswapRouter: '0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F',
            pancakeswapRouter: '0x10ED43C718714eb63d5aA57B78B54704E256024E',
            quickswapRouter: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff',
            '1inchRouter': '0x1111111254EEB25477B68fb85Ed929f73A960582'
        };

        // Token contracts (popular trading pairs)
        this.tokens = {
            USDT: {
                1: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
                56: '0x55d398326f99059fF775485246999027B3197955',
                137: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F'
            },
            USDC: {
                1: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
                56: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
                137: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174'
            },
            WETH: {
                1: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
                56: '0x2170Ed0880ac9A755fd29B2688956BD959F933F8',
                137: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619'
            },
            WBTC: {
                1: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
                56: '0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c',
                137: '0x1bfd67037b42cf73acF2047067bd4F2C47D9BfD6'
            }
        };

        // Initialize wallet state listeners
        this.initializeListeners();
    }

    /**
     * Initialize event listeners for wallet changes
     */
    initializeListeners() {
        if (typeof window !== 'undefined' && window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts) => {
                this.handleAccountsChanged(accounts);
            });

            window.ethereum.on('chainChanged', (chainId) => {
                this.handleChainChanged(chainId);
            });

            window.ethereum.on('disconnect', () => {
                this.disconnect();
            });
        }
    }

    /**
     * Connect MetaMask wallet
     */
    async connectMetaMask() {
        try {
            if (!window.ethereum) {
                throw new Error('MetaMask not installed');
            }

            // Request account access
            const accounts = await window.ethereum.request({
                method: 'eth_requestAccounts'
            });

            // Create provider and signer
            this.provider = new ethers.providers.Web3Provider(window.ethereum);
            this.signer = this.provider.getSigner();
            this.address = accounts[0];
            this.walletType = 'MetaMask';

            // Get network info
            const network = await this.provider.getNetwork();
            this.chainId = network.chainId;

            // Get balance
            await this.updateBalance();

            this.emitConnectionSuccess();
            return this.getConnectionInfo();

        } catch (error) {
            console.error('MetaMask connection error:', error);
            throw error;
        }
    }

    /**
     * Connect WalletConnect (mobile wallets)
     */
    async connectWalletConnect() {
        try {
            const provider = new WalletConnectProvider({
                infuraId: process.env.INFURA_ID || 'your-infura-id',
                rpc: this.networks,
                qrcodeModalOptions: {
                    mobileLinks: [
                        'metamask',
                        'trust',
                        'rainbow',
                        'argent',
                        'imtoken',
                        'pillar'
                    ]
                }
            });

            // Enable session
            await provider.enable();

            // Create ethers provider
            this.provider = new ethers.providers.Web3Provider(provider);
            this.signer = this.provider.getSigner();
            this.address = await this.signer.getAddress();
            this.walletType = 'WalletConnect';

            // Get network info
            const network = await this.provider.getNetwork();
            this.chainId = network.chainId;

            // Get balance
            await this.updateBalance();

            this.emitConnectionSuccess();
            return this.getConnectionInfo();

        } catch (error) {
            console.error('WalletConnect error:', error);
            throw error;
        }
    }

    /**
     * Connect Coinbase Wallet
     */
    async connectCoinbaseWallet() {
        try {
            const APP_NAME = 'Autonomous Trading System';
            const APP_LOGO_URL = 'https://crypto-trading-bot-14904.fly.dev/logo.png';
            const DEFAULT_ETH_JSONRPC_URL = this.networks[1].rpc;
            const DEFAULT_CHAIN_ID = 1;

            const coinbaseWallet = new CoinbaseWalletSDK({
                appName: APP_NAME,
                appLogoUrl: APP_LOGO_URL,
                darkMode: true
            });

            const ethereum = coinbaseWallet.makeWeb3Provider(
                DEFAULT_ETH_JSONRPC_URL,
                DEFAULT_CHAIN_ID
            );

            // Request accounts
            const accounts = await ethereum.request({
                method: 'eth_requestAccounts'
            });

            // Create provider and signer
            this.provider = new ethers.providers.Web3Provider(ethereum);
            this.signer = this.provider.getSigner();
            this.address = accounts[0];
            this.walletType = 'Coinbase Wallet';

            // Get network info
            const network = await this.provider.getNetwork();
            this.chainId = network.chainId;

            // Get balance
            await this.updateBalance();

            this.emitConnectionSuccess();
            return this.getConnectionInfo();

        } catch (error) {
            console.error('Coinbase Wallet error:', error);
            throw error;
        }
    }

    /**
     * Connect hardware wallet (Ledger/Trezor)
     */
    async connectHardwareWallet(type = 'ledger') {
        try {
            // Dynamic import for hardware wallet support
            const { default: TransportWebUSB } = await import('@ledgerhq/hw-transport-webusb');
            const { default: Eth } = await import('@ledgerhq/hw-app-eth');

            // Create transport
            const transport = await TransportWebUSB.create();
            const eth = new Eth(transport);

            // Get address from first account
            const result = await eth.getAddress("44'/60'/0'/0/0");
            this.address = result.address;
            this.walletType = type.charAt(0).toUpperCase() + type.slice(1);

            // Create read-only provider (hardware wallets need special handling for signing)
            this.provider = new ethers.providers.JsonRpcProvider(this.networks[1].rpc);

            // Get balance
            await this.updateBalance();

            this.emitConnectionSuccess();
            return this.getConnectionInfo();

        } catch (error) {
            console.error('Hardware wallet error:', error);
            throw error;
        }
    }

    /**
     * Connect to Binance Chain Wallet
     */
    async connectBinanceWallet() {
        try {
            if (!window.BinanceChain) {
                throw new Error('Binance Chain Wallet not installed');
            }

            // Request accounts
            const accounts = await window.BinanceChain.request({
                method: 'eth_requestAccounts'
            });

            // Create provider and signer
            this.provider = new ethers.providers.Web3Provider(window.BinanceChain);
            this.signer = this.provider.getSigner();
            this.address = accounts[0];
            this.walletType = 'Binance Wallet';

            // Get network info
            const network = await this.provider.getNetwork();
            this.chainId = network.chainId;

            // Get balance
            await this.updateBalance();

            this.emitConnectionSuccess();
            return this.getConnectionInfo();

        } catch (error) {
            console.error('Binance Wallet error:', error);
            throw error;
        }
    }

    /**
     * Update wallet balance
     */
    async updateBalance() {
        if (!this.provider || !this.address) return;

        try {
            const balance = await this.provider.getBalance(this.address);
            this.balance = ethers.utils.formatEther(balance);

            // Also get token balances
            const tokenBalances = await this.getTokenBalances();
            this.tokenBalances = tokenBalances;

        } catch (error) {
            console.error('Balance update error:', error);
        }
    }

    /**
     * Get token balances for connected wallet
     */
    async getTokenBalances() {
        const balances = {};
        const erc20Abi = [
            'function balanceOf(address owner) view returns (uint256)',
            'function decimals() view returns (uint8)',
            'function symbol() view returns (string)'
        ];

        for (const [symbol, addresses] of Object.entries(this.tokens)) {
            const tokenAddress = addresses[this.chainId];
            if (!tokenAddress) continue;

            try {
                const contract = new ethers.Contract(tokenAddress, erc20Abi, this.provider);
                const balance = await contract.balanceOf(this.address);
                const decimals = await contract.decimals();

                balances[symbol] = {
                    balance: ethers.utils.formatUnits(balance, decimals),
                    decimals,
                    address: tokenAddress
                };
            } catch (error) {
                console.error(`Failed to get ${symbol} balance:`, error);
            }
        }

        return balances;
    }

    /**
     * Execute swap on DEX
     */
    async executeSwap(params) {
        const {
            fromToken,
            toToken,
            amount,
            slippage = 0.5,
            dex = 'uniswap'
        } = params;

        try {
            // Get router address
            const routerAddress = this.dexContracts[`${dex}Router`];
            if (!routerAddress) {
                throw new Error(`DEX ${dex} not supported`);
            }

            // Create router contract
            const routerAbi = [
                'function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)',
                'function swapExactETHForTokens(uint amountOutMin, address[] calldata path, address to, uint deadline) external payable returns (uint[] memory amounts)',
                'function swapExactTokensForETH(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)'
            ];

            const router = new ethers.Contract(routerAddress, routerAbi, this.signer);

            // Prepare swap parameters
            const amountIn = ethers.utils.parseUnits(amount.toString(), 18);
            const amountOutMin = amountIn.mul(100 - slippage * 100).div(100);
            const path = [
                this.tokens[fromToken][this.chainId],
                this.tokens[toToken][this.chainId]
            ];
            const deadline = Math.floor(Date.now() / 1000) + 60 * 20; // 20 minutes

            // Approve token spending
            if (fromToken !== 'ETH') {
                await this.approveToken(
                    this.tokens[fromToken][this.chainId],
                    routerAddress,
                    amountIn
                );
            }

            // Execute swap
            let tx;
            if (fromToken === 'ETH') {
                tx = await router.swapExactETHForTokens(
                    amountOutMin,
                    path,
                    this.address,
                    deadline,
                    { value: amountIn }
                );
            } else if (toToken === 'ETH') {
                tx = await router.swapExactTokensForETH(
                    amountIn,
                    amountOutMin,
                    path,
                    this.address,
                    deadline
                );
            } else {
                tx = await router.swapExactTokensForTokens(
                    amountIn,
                    amountOutMin,
                    path,
                    this.address,
                    deadline
                );
            }

            // Wait for confirmation
            const receipt = await tx.wait();

            this.emitTransactionSuccess(receipt);
            return receipt;

        } catch (error) {
            console.error('Swap execution error:', error);
            throw error;
        }
    }

    /**
     * Approve token spending
     */
    async approveToken(tokenAddress, spenderAddress, amount) {
        const erc20Abi = [
            'function approve(address spender, uint256 amount) external returns (bool)'
        ];

        const token = new ethers.Contract(tokenAddress, erc20Abi, this.signer);
        const tx = await token.approve(spenderAddress, amount);
        await tx.wait();
    }

    /**
     * Execute limit order
     */
    async placeLimitOrder(params) {
        const {
            fromToken,
            toToken,
            amount,
            limitPrice,
            expiry = 86400 // 24 hours default
        } = params;

        try {
            // Use 0x Protocol for limit orders
            const response = await fetch('https://api.0x.org/orderbook/v1/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    '0x-api-key': process.env.ZEROX_API_KEY
                },
                body: JSON.stringify({
                    makerToken: this.tokens[fromToken][this.chainId],
                    takerToken: this.tokens[toToken][this.chainId],
                    makerAmount: ethers.utils.parseUnits(amount.toString(), 18).toString(),
                    takerAmount: ethers.utils.parseUnits((amount * limitPrice).toString(), 18).toString(),
                    maker: this.address,
                    expiry: Math.floor(Date.now() / 1000) + expiry,
                    chainId: this.chainId
                })
            });

            const order = await response.json();

            // Sign order
            const signature = await this.signer._signTypedData(
                order.domain,
                order.types,
                order.message
            );

            // Submit signed order
            const submitResponse = await fetch('https://api.0x.org/orderbook/v1/order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    '0x-api-key': process.env.ZEROX_API_KEY
                },
                body: JSON.stringify({
                    ...order,
                    signature
                })
            });

            const result = await submitResponse.json();
            this.emitOrderPlaced(result);
            return result;

        } catch (error) {
            console.error('Limit order error:', error);
            throw error;
        }
    }

    /**
     * Get gas prices
     */
    async getGasPrice() {
        try {
            const gasPrice = await this.provider.getGasPrice();
            return {
                standard: ethers.utils.formatUnits(gasPrice, 'gwei'),
                fast: ethers.utils.formatUnits(gasPrice.mul(125).div(100), 'gwei'),
                instant: ethers.utils.formatUnits(gasPrice.mul(150).div(100), 'gwei')
            };
        } catch (error) {
            console.error('Gas price error:', error);
            return { standard: '30', fast: '40', instant: '50' };
        }
    }

    /**
     * Switch network
     */
    async switchNetwork(chainId) {
        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: `0x${chainId.toString(16)}` }]
            });

            this.chainId = chainId;
            await this.updateBalance();

        } catch (error) {
            // If network doesn't exist, add it
            if (error.code === 4902) {
                await this.addNetwork(chainId);
            } else {
                throw error;
            }
        }
    }

    /**
     * Add new network to wallet
     */
    async addNetwork(chainId) {
        const network = this.networks[chainId];
        if (!network) {
            throw new Error('Network not supported');
        }

        try {
            await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [{
                    chainId: `0x${chainId.toString(16)}`,
                    chainName: network.name,
                    nativeCurrency: {
                        name: network.currency,
                        symbol: network.currency,
                        decimals: 18
                    },
                    rpcUrls: [network.rpc],
                    blockExplorerUrls: [this.getExplorerUrl(chainId)]
                }]
            });
        } catch (error) {
            console.error('Add network error:', error);
            throw error;
        }
    }

    /**
     * Get block explorer URL
     */
    getExplorerUrl(chainId) {
        const explorers = {
            1: 'https://etherscan.io',
            56: 'https://bscscan.com',
            137: 'https://polygonscan.com',
            42161: 'https://arbiscan.io',
            10: 'https://optimistic.etherscan.io',
            43114: 'https://snowtrace.io',
            250: 'https://ftmscan.com',
            25: 'https://cronoscan.com',
            8453: 'https://basescan.org'
        };
        return explorers[chainId] || 'https://etherscan.io';
    }

    /**
     * Sign message
     */
    async signMessage(message) {
        try {
            const signature = await this.signer.signMessage(message);
            return signature;
        } catch (error) {
            console.error('Sign message error:', error);
            throw error;
        }
    }

    /**
     * Send transaction
     */
    async sendTransaction(to, value, data = '0x') {
        try {
            const tx = await this.signer.sendTransaction({
                to,
                value: ethers.utils.parseEther(value.toString()),
                data
            });

            const receipt = await tx.wait();
            this.emitTransactionSuccess(receipt);
            return receipt;

        } catch (error) {
            console.error('Send transaction error:', error);
            throw error;
        }
    }

    /**
     * Get transaction history
     */
    async getTransactionHistory(limit = 10) {
        try {
            // Use Etherscan API or similar
            const apiKey = process.env.ETHERSCAN_API_KEY;
            const baseUrl = this.getApiUrl(this.chainId);

            const response = await fetch(
                `${baseUrl}/api?module=account&action=txlist&address=${this.address}&startblock=0&endblock=99999999&sort=desc&apikey=${apiKey}`
            );

            const data = await response.json();
            return data.result.slice(0, limit);

        } catch (error) {
            console.error('Transaction history error:', error);
            return [];
        }
    }

    /**
     * Get API URL for chain
     */
    getApiUrl(chainId) {
        const apis = {
            1: 'https://api.etherscan.io',
            56: 'https://api.bscscan.com',
            137: 'https://api.polygonscan.com',
            42161: 'https://api.arbiscan.io',
            10: 'https://api-optimistic.etherscan.io',
            43114: 'https://api.snowtrace.io',
            250: 'https://api.ftmscan.com',
            25: 'https://api.cronoscan.com',
            8453: 'https://api.basescan.org'
        };
        return apis[chainId] || 'https://api.etherscan.io';
    }

    /**
     * Disconnect wallet
     */
    async disconnect() {
        this.provider = null;
        this.signer = null;
        this.address = null;
        this.chainId = null;
        this.walletType = null;
        this.balance = null;
        this.tokenBalances = null;

        this.emitDisconnection();
    }

    /**
     * Handle account change
     */
    handleAccountsChanged(accounts) {
        if (accounts.length === 0) {
            this.disconnect();
        } else {
            this.address = accounts[0];
            this.updateBalance();
            this.emitAccountChange(accounts[0]);
        }
    }

    /**
     * Handle chain change
     */
    handleChainChanged(chainId) {
        this.chainId = parseInt(chainId, 16);
        this.updateBalance();
        this.emitChainChange(this.chainId);
    }

    /**
     * Get connection info
     */
    getConnectionInfo() {
        return {
            connected: !!this.address,
            address: this.address,
            chainId: this.chainId,
            network: this.networks[this.chainId]?.name,
            walletType: this.walletType,
            balance: this.balance,
            tokenBalances: this.tokenBalances
        };
    }

    /**
     * Event emitters
     */
    emitConnectionSuccess() {
        window.dispatchEvent(new CustomEvent('walletConnected', {
            detail: this.getConnectionInfo()
        }));
    }

    emitDisconnection() {
        window.dispatchEvent(new CustomEvent('walletDisconnected'));
    }

    emitAccountChange(account) {
        window.dispatchEvent(new CustomEvent('accountChanged', {
            detail: { account }
        }));
    }

    emitChainChange(chainId) {
        window.dispatchEvent(new CustomEvent('chainChanged', {
            detail: { chainId, network: this.networks[chainId] }
        }));
    }

    emitTransactionSuccess(receipt) {
        window.dispatchEvent(new CustomEvent('transactionSuccess', {
            detail: receipt
        }));
    }

    emitOrderPlaced(order) {
        window.dispatchEvent(new CustomEvent('orderPlaced', {
            detail: order
        }));
    }
}

// Export for use
export default WalletConnector;

// Auto-initialize if in browser
if (typeof window !== 'undefined') {
    window.WalletConnector = new WalletConnector();
}