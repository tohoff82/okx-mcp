# OKX MCP Server

[![npm version](https://img.shields.io/npm/v/okx-mcp.svg)](https://www.npmjs.com/package/okx-mcp)
[![Downloads](https://img.shields.io/npm/dm/okx-mcp.svg)](https://www.npmjs.com/package/okx-mcp)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js Version](https://img.shields.io/node/v/okx-mcp.svg)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org)

A comprehensive Model Context Protocol (MCP) server that provides AI assistants with full access to OKX cryptocurrency exchange functionality. Manage your portfolio, execute spot and futures trades, and analyze your trading performance through natural language conversations with Claude Desktop or GitHub Copilot.

## ⚡ Features

- **📊 Portfolio Management** - View balances, asset allocation, and account summary
- **💹 Spot Trading** - Place and cancel spot market/limit orders
- **🚀 Futures Trading** - Trade with leverage using cross/isolated margin modes
- **📈 Market Data** - Real-time tickers, instruments, and trading pairs
- **📝 Order Management** - Track open orders, view history, and manage positions
- **🔐 Security First** - Local processing, direct API communication, no data persistence

## 🔒 Security Model

**Important:** This MCP server provides **full trading capabilities**, including the ability to place and cancel both spot and futures orders. While it cannot withdraw funds, it can execute trades that may result in financial loss.

### Security Features
- ✅ **Local Processing** - All data processed on your machine
- ✅ **Direct API Access** - Communicates directly with OKX, no intermediaries
- ✅ **No Data Persistence** - Trading data never saved to disk
- ✅ **Environment-Based Credentials** - API keys stored in config, not in code
- ⚠️ **Trading Enabled** - Can place/cancel spot and futures orders (no withdrawals)

### Recommended API Permissions
For **read-only portfolio tracking**:
- **Read**: ✅ Enable
- **Trade**: ❌ Disable
- **Withdraw**: ❌ Disable

For **full trading functionality**:
- **Read**: ✅ Enable
- **Trade**: ✅ Enable
- **Withdraw**: ❌ Disable (not needed, stay secure)

## 🎯 What You Can Do

### 📱 **See It In Action**

![Claude Desktop with OKX MCP Server](docs/images/claude-summary.png)

*Example: Ask Claude "give me account summary" and instantly get your portfolio breakdown, asset allocation, and trading insights.*

Ask Claude or Copilot natural language questions about your OKX account:

### 💰 **Portfolio Management**
- *"What's my current portfolio balance?"*
- *"Show me my asset allocation"*
- *"Which coins do I own and how much are they worth?"*
- *"What's my total unrealized profit/loss?"*

### 📊 **Market Analysis**
- *"What's the current BTC-USDT price?"*
- *"Show me available futures contracts for ETH"*
- *"Get me the ticker for BTC-USD-SWAP perpetual"*
- *"What spot trading pairs are available?"*

### 💹 **Spot Trading**
- *"Buy 100 USDT worth of BTC at market price"*
- *"Place a limit order to sell 0.01 BTC at $100,000"*
- *"Cancel my open order for ETH-USDT"*
- *"Show me all my pending spot orders"*

### � **Futures Trading**
- *"Open a long BTC futures position with 10x leverage"*
- *"Show me my current futures positions"*
- *"What's the liquidation price for my ETH position?"*
- *"Close my BTC-USD-250328 long position"*

### 🎯 **Trading Analysis**
- *"Show me my open positions with P&L"*
- *"Analyze my BTC trading history from last month"*
- *"Create a detailed report of my portfolio performance"*
- *"What orders do I have pending?"*

**Transform your trading with AI-powered insights and execution—all through natural conversation.**

## 🚀 Quick Start

### Step 1: Create OKX API Credentials

1. **Access Your OKX Account**:
   - **Existing users**: Go to [OKX.com](https://www.okx.com) and log in
   - **New users**: Sign up at [OKX.com](https://okx.com/join/16742056) and complete account verification

2. **Open API Management**:
   - Navigate to: [https://www.okx.com/account/my-api](https://www.okx.com/account/my-api)

3. **Create Your API Key**:
   - Click **"Create API Key"**
   - Enter a descriptive name (e.g., "MCP Server")
   - Create and save a secure **passphrase** (you'll need this later)

4. **Set Permissions**:
   
   **For Read-Only Access (Portfolio Tracking Only):**
   - **Read**: ✅ **Enable**
   - **Trade**: ❌ **Disable**
   - **Withdraw**: ❌ **Disable**
   
   **For Full Trading (Recommended):**
   - **Read**: ✅ **Enable**
   - **Trade**: ✅ **Enable** (required for spot/futures trading)
   - **Withdraw**: ❌ **Disable** (keep this disabled for security)

5. **Generate and Save Credentials**:
   - Click **"Submit All"** to create the API key
   - Click **"Show info"** to reveal your credentials
   - Click **"Copy API key info"** to copy all details
   
   **Your credentials will look like this:**
   ```
   apikey = "12345678-abcd-1234-efgh-123456789abc"
   secretkey = "ABCD1234EFGH5678IJKL9012MNOP3456"
   IP = ""
   API key name = "MCP Server"
   Permissions = "Read, Trade"
   ```

6. **Secure Your Credentials**:
   - Save the **API Key**, **Secret Key**, and **Passphrase** securely
   - ⚠️ **Critical**: The Secret Key is only shown once - save it immediately!

### Step 2: Install Node.js (if needed)

Visit [https://nodejs.org](https://nodejs.org/download) and download the **LTS version** for your operating system.

### Step 3: Configure Claude Desktop

1. **Open Claude Desktop Settings**:
   - Launch Claude Desktop application
   - Click on **Settings** (gear icon in the bottom-left corner)

2. **Access Developer Section**:
   - Scroll down to the bottom of the settings panel
   - Click on **"Developer"** section

3. **Edit Configuration**:
   - Click on **"Edit Config"** button
   - This will open the `claude_desktop_config.json` file in your default text editor

4. **Add OKX MCP Server Configuration**:
   - Replace the entire file content with this configuration:
   ```json
   {
     "mcpServers": {
       "okx-mcp": {
         "command": "okx-mcp",
         "env": {
           "OKX_API_KEY": "your_api_key_here",
           "OKX_API_SECRET": "your_secret_key_here",
           "OKX_API_PASSPHRASE": "your_passphrase_here"
         }
       }
     }
   }
   ```

5. **Update Your Credentials**:
   - Replace `your_api_key_here` with your actual **API Key** from Step 1
   - Replace `your_secret_key_here` with your actual **Secret Key** from Step 1
   - Replace `your_passphrase_here` with your actual **Passphrase** from Step 1
   - **Save the file** and close the text editor

6. **Restart Claude Desktop**:
   - Close Claude Desktop completely
   - Reopen the application to load the new configuration

7. **Test the Connection**:
   - Start a new conversation in Claude Desktop
   - Try asking: *"Show my portfolio"* or *"Get my account summary"*
   - If successful, Claude will retrieve and display your OKX account data

### Step 3 (Alternative): Configure VS Code with GitHub Copilot

If you're using VS Code with GitHub Copilot, you can configure the OKX MCP server in your VS Code settings:

1. **Locate your MCP configuration file**:
   - **macOS**: `~/Library/Application Support/Code/User/mcp.json`
   - **Windows**: `%APPDATA%\Code\User\mcp.json`
   - **Linux**: `~/.config/Code/User/mcp.json`

2. **Add OKX MCP Server Configuration**:
   ```json
   {
     "servers": {
       "okx-mcp": {
         "command": "node",
         "args": [
           "/absolute/path/to/okx-mcp/dist/stdio.js"
         ],
         "env": {
           "OKX_API_KEY": "your_api_key_here",
           "OKX_API_SECRET": "your_secret_key_here",
           "OKX_API_PASSPHRASE": "your_passphrase_here"
         },
         "type": "stdio"
       }
     }
   }
   ```

3. **Update the Configuration**:
   - Replace `/absolute/path/to/okx-mcp/dist/stdio.js` with the actual path to your built server
   - Replace `your_api_key_here` with your actual **API Key**
   - Replace `your_secret_key_here` with your actual **Secret Key**
   - Replace `your_passphrase_here` with your actual **Passphrase**
   - Save the file

4. **Build the Server** (if not already built):
   ```bash
   cd /path/to/okx-mcp
   npm install
   npm run build
   ```

5. **Reload VS Code**:
   - Press `Cmd+Shift+P` (macOS) or `Ctrl+Shift+P` (Windows/Linux)
   - Type "Developer: Reload Window" and press Enter

6. **Test the Integration**:
   - Open GitHub Copilot Chat in VS Code
   - Try asking: *"Show me my OKX portfolio"* or *"Get my account summary"*
   - The MCP server will start automatically when Copilot uses it

**Note**: The server must be built (`npm run build`) before it can be used with VS Code.

## 📦 Available Tools

The MCP server provides **14 tools** organized into three categories:

### Portfolio & Account Management (5 tools)

<details>
<summary><b>get_account_summary</b> - Get aggregated portfolio metrics</summary>

**Parameters:** None

**Returns:** Total account value, asset allocation, performance metrics

**Example:**
```
"Show me my account summary"
```
</details>

<details>
<summary><b>get_portfolio</b> - Get detailed asset balances</summary>

**Parameters:** None

**Returns:** List of all currencies with balances, available amounts, and USDT values

**Example:**
```
"What assets do I have in my portfolio?"
```
</details>

<details>
<summary><b>get_positions</b> - Get all derivative positions</summary>

**Parameters:** None

**Returns:** All open derivative positions with entry price, size, and unrealized P&L

**Example:**
```
"Show me my open positions"
```
</details>

<details>
<summary><b>get_open_orders</b> - Get all pending orders</summary>

**Parameters:** None

**Returns:** All currently open orders across all instruments

**Example:**
```
"What orders do I have pending?"
```
</details>

<details>
<summary><b>get_order_history</b> - Get historical filled orders</summary>

**Parameters:**
- `instId` (required): Instrument ID (e.g., "BTC-USDT")
- `begin` (optional): Start timestamp in milliseconds
- `end` (optional): End timestamp in milliseconds

**Returns:** Historical order data with execution details

**Example:**
```
"Show my BTC-USDT trading history from last month"
```
</details>

### Spot Trading (4 tools)

<details>
<summary><b>get_spot_instruments</b> - Get available spot trading pairs</summary>

**Parameters:**
- `instId` (optional): Specific instrument to query

**Returns:** Trading rules including min/max order sizes, tick size, lot size, and trading state

**Example:**
```
"What are the trading rules for BTC-USDT?"
```
</details>

<details>
<summary><b>get_spot_ticker</b> - Get real-time spot market data</summary>

**Parameters:**
- `instId` (required): Trading pair (e.g., "BTC-USDT")

**Returns:** Last price, bid/ask, 24h volume, high/low, and other market data

**Example:**
```
"What's the current price of BTC-USDT?"
```
</details>

<details>
<summary><b>place_spot_order</b> - Place a spot trading order</summary>

**Parameters:**
- `instId` (required): Trading pair (e.g., "BTC-USDT")
- `side` (required): "buy" or "sell"
- `ordType` (required): "market", "limit", "post_only", "fok", or "ioc"
- `sz` (required): Quantity to trade
- `px` (conditional): Price (required for limit orders)
- `tgtCcy` (optional): "base_ccy" or "quote_ccy" (default: base_ccy)
- `clOrdId` (optional): Client order ID (max 32 characters)

**Returns:** Order result with OKX order ID

**Example:**
```
"Buy 100 USDT worth of BTC at market price"
"Place a limit order to sell 0.01 BTC at 95000 USDT"
```
</details>

<details>
<summary><b>cancel_spot_order</b> - Cancel a pending spot order</summary>

**Parameters:**
- `instId` (required): Trading pair
- `ordId` (optional): OKX order ID (use this OR clOrdId)
- `clOrdId` (optional): Client order ID (use this OR ordId)

**Returns:** Cancellation confirmation

**Example:**
```
"Cancel my pending BTC-USDT order 123456789"
```
</details>

### Futures Trading (5 tools)

<details>
<summary><b>get_futures_instruments</b> - Get available futures contracts</summary>

**Parameters:**
- `uly` (optional): Underlying asset (e.g., "BTC-USD")
- `instFamily` (optional): Instrument family
- `instId` (optional): Specific contract ID

**Returns:** Contract specifications including leverage options, contract value, settlement currency, expiration time, and trading limits

**Example:**
```
"Show me all BTC futures contracts"
"What are the specs for BTC-USD-250328?"
```
</details>

<details>
<summary><b>get_futures_ticker</b> - Get real-time futures market data</summary>

**Parameters:**
- `instId` (required): Contract ID (e.g., "BTC-USD-250328", "ETH-USDT-SWAP")

**Returns:** Last price, bid/ask, 24h volume, high/low, and other market data

**Example:**
```
"What's the current price of BTC-USD-SWAP?"
```
</details>

<details>
<summary><b>place_futures_order</b> - Place a futures order with leverage</summary>

**Parameters:**
- `instId` (required): Contract ID (e.g., "BTC-USD-250328", "ETH-USDT-SWAP")
- `side` (required): "buy" (open long/close short) or "sell" (open short/close long)
- `ordType` (required): "market", "limit", "post_only", "fok", or "ioc"
- `sz` (required): Quantity in contracts
- `px` (conditional): Price per contract (required for limit orders)
- `tdMode` (required): "cross" (cross margin) or "isolated" (isolated margin)
- `posSide` (optional): "long", "short", or "net" (default: net)
- `ccy` (optional): Margin currency
- `clOrdId` (optional): Client order ID
- `reduceOnly` (optional): Only reduce existing positions

**Returns:** Order result with OKX order ID

**Example:**
```
"Open a long position on BTC-USD-SWAP with 10x leverage using cross margin"
"Close my BTC-USD-250328 long position at market"
```
</details>

<details>
<summary><b>cancel_futures_order</b> - Cancel a pending futures order</summary>

**Parameters:**
- `instId` (required): Contract ID
- `ordId` (optional): OKX order ID (use this OR clOrdId)
- `clOrdId` (optional): Client order ID (use this OR ordId)

**Returns:** Cancellation confirmation

**Example:**
```
"Cancel my pending futures order 987654321"
```
</details>

<details>
<summary><b>get_futures_positions</b> - Get detailed futures positions</summary>

**Parameters:**
- `instId` (optional): Filter by specific contract
- `posId` (optional): Filter by position ID

**Returns:** Comprehensive position data including:
- Position size and available amount
- Entry price and mark price
- Unrealized P&L and P&L ratio
- Current leverage
- **Liquidation price** (critical for risk management)
- Margin usage and margin ratio
- Auto-deleveraging (ADL) indicator
- Greeks (for options)

**Example:**
```
"Show me all my futures positions"
"What's the liquidation price for my ETH position?"
```
</details>

---

## 📚 Documentation

For detailed usage guides and best practices:

- **[Spot Trading Guide](docs/SPOT_TRADING.md)** - Complete guide to spot trading features, order types, and examples
- **[Futures Trading Guide](docs/FUTURES_TRADING.md)** - Comprehensive guide to leverage trading, margin modes, risk management, and trading strategies
- **[Implementation Summary](docs/IMPLEMENTATION_SUMMARY.md)** - Technical implementation details and architecture
- **[Changelog](docs/CHANGELOG.md)** - Version history and updates
- **[Security](docs/SECURITY.md)** - Security best practices and considerations


---

## 🛠️ Development

### Local Development

```bash
# Clone the repository
git clone https://github.com/tohoff82/okx-mcp.git
cd okx-mcp

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your OKX API credentials

# Build the project
npm run build

# Run in development mode
npm run dev
```

### Project Structure

```
src/
├── services/
│   └── okxApiClient.ts          # OKX API client with rate limiting
└── tools/                       # MCP tool implementations
    ├── get_account_summary.ts   # Account metrics aggregation
    ├── get_portfolio.ts         # Asset balances
    ├── get_positions.ts         # Derivative positions
    ├── get_open_orders.ts       # Pending orders
    ├── get_order_history.ts     # Historical orders
    ├── get_spot_instruments.ts  # Spot trading pairs
    ├── get_spot_ticker.ts       # Spot market data
    ├── place_spot_order.ts      # Spot order placement
    ├── cancel_spot_order.ts     # Spot order cancellation
    ├── get_futures_instruments.ts # Futures contracts
    ├── get_futures_ticker.ts    # Futures market data
    ├── place_futures_order.ts   # Futures order placement
    ├── cancel_futures_order.ts  # Futures order cancellation
    └── get_futures_positions.ts # Futures position details
```

### Running as Background Daemon (macOS/Linux)

For local development, run the MCP server as a background daemon:

```bash
# Make the script executable (first time only)
chmod +x run_dev.sh

# Start the server in background
./run_dev.sh start

# Check server status and view recent logs
./run_dev.sh status

# Follow logs in real-time
./run_dev.sh logs

# Stop the server
./run_dev.sh stop

# Restart the server
./run_dev.sh restart
```

**Features:**
- Process management with PID tracking
- Separate log files (stdout/stderr)
- Auto-build before starting
- Environment variable loading
- Graceful shutdown

**Log Files:**
- `.okx-mcp.pid` - Process ID
- `okx-mcp.log` - Standard output
- `okx-mcp.error.log` - Error logs

### Building

```bash
npm run build
```

Compiles TypeScript to JavaScript in the `dist/` directory.

### Technology Stack

- **Runtime**: Node.js 20+
- **Language**: TypeScript 5.9+
- **Framework**: [xmcp](https://xmcp.dev/) - MCP server framework
- **API Client**: [okx-api](https://github.com/tiagosiebler/okx-api) - Official OKX API wrapper
- **Validation**: Zod - Schema validation
- **Build Tool**: SWC - Fast TypeScript compiler

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes with clear commit messages
4. Add tests if applicable
5. Ensure `npm run build` succeeds
6. Submit a pull request

### Development Guidelines

- Follow existing code style and patterns
- Add proper error handling
- Include JSDoc comments for public APIs
- Update documentation for new features
- Test with small amounts first

---

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

---

## 🆘 Support

### **💳 Support Our Development**
**[🔗 Donate via Monobank →](https://send.monobank.ua/4yPJS8ta1c)**

If you encounter issues or have questions:

1. **Check Documentation**: Review the [docs/](docs/) folder for detailed guides
2. **Search Issues**: Look through [GitHub Issues](https://github.com/tohoff82/okx-mcp/issues) for similar problems
3. **Create an Issue**: Open a new issue with:
   - Clear description of the problem
   - Steps to reproduce
   - Environment details (OS, Node.js version)
   - Error messages (redact sensitive data!)
   - Expected vs actual behavior

### Common Issues

- **"Invalid API credentials"** - Verify your API key format and permissions
- **"Rate limit exceeded"** - The client handles this automatically; wait and retry
- **"Insufficient margin"** - Ensure you have enough balance for the trade
- **"Invalid contract ID"** - Check instrument IDs with `get_futures_instruments`

---

## ⚠️ Disclaimer

**USE AT YOUR OWN RISK**

- Cryptocurrency trading carries significant financial risk
- Futures trading with leverage can result in substantial losses
- This software is provided "as is" without warranties
- Always test with small amounts first
- Never trade more than you can afford to lose
- The authors are not responsible for any financial losses

**Security Reminders:**
- Never share your API keys
- Keep API withdraw permissions disabled
- Use isolated margin for risk control
- Monitor liquidation prices closely
- Set stop-loss orders for protection

---

## 🌟 Acknowledgments

- **[xmcp Framework](https://xmcp.dev/)** - MCP server framework
- **[Model Context Protocol](https://modelcontextprotocol.io/)** - Protocol specification
- **[okx-api](https://github.com/tiagosiebler/okx-api)** - OKX API wrapper by tiagosiebler
- **[OKX](https://www.okx.com)** - Cryptocurrency exchange platform
- **[Anthropic](https://www.anthropic.com)** - Claude AI assistant

---

## 🔗 Links

- **Repository**: [https://github.com/tohoff82/okx-mcp](https://github.com/tohoff82/okx-mcp)
- **OKX API Docs**: [https://www.okx.com/docs-v5/en/](https://www.okx.com/docs-v5/en/)
- **MCP Documentation**: [https://modelcontextprotocol.io/](https://modelcontextprotocol.io/)

---

**Built with ❤️ for the crypto trading community**
