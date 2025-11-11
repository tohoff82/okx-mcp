# OKX MCP Server

[![npm version](https://img.shields.io/npm/v/okx-mcp.svg)](https://www.npmjs.com/package/okx-mcp)
[![Downloads](https://img.shields.io/npm/dm/okx-mcp.svg)](https://www.npmjs.com/package/okx-mcp)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js Version](https://img.shields.io/node/v/okx-mcp.svg)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org)

A Model Context Protocol (MCP) server that provides access to OKX trading and portfolio management functionality. This package allows AI assistants to interact with your OKX account to retrieve portfolio information, trading positions, order history, and more.

**This MCP server is designed with security as a top priority.** Here's what makes it safe to use:

### 🔒 **Built-in Security Features**
- **Read-Only Access**: The server only requires read permissions - it cannot place trades or withdraw funds
- **Local Processing**: All data is processed locally on your machine and never stored or transmitted to third parties
- **No Data Persistence**: Your trading data is never saved to disk or cached permanently
- **Direct API Communication**: Connects directly to OKX APIs without intermediary servers

## What You Can Do

### 📱 **See It In Action**

![Claude Desktop with OKX MCP Server](docs/images/claude-summary.png)

*Example: Ask Claude "give me account summary" and instantly get your portfolio breakdown, asset allocation, and trading insights—all from your OKX account data.*


**Transform your trading experience with AI-powered portfolio insights.** Once configured, you can ask Claude natural language questions about your OKX account:

### 💰 **Portfolio Management**
- *"What's my current portfolio balance?"*
- *"Show me my asset allocation"*
- *"Which coins do I own and how much are they worth?"*
- *"What's my biggest position by value?"*

### 📊 **Trading Analysis** 
- *"Show me my open positions with P&L"*
- *"What orders do I have pending?"*
- *"Analyze my BTC trading history from last month"*
- *"How did my ETH trades perform this week?"*

### 🎯 **Smart Insights**
- *"What's my total unrealized profit/loss?"*
- *"Which assets have gained the most value?"*
- *"Give me a summary of my trading activity"*
- *"How is my portfolio performing today?"*

### 🔍 **Detailed Reporting**
- *"Create a detailed report of my portfolio"*
- *"Show me all my completed trades for BTC-USDT"*
- *"What's my trading volume for this month?"*
- *"Break down my portfolio by percentage"*

**The AI can provide instant analysis, generate insights, and help you make informed trading decisions—all through simple conversation.**

## Quick Start

### Step 1: Create OKX API Credentials

1. **Access Your OKX Account**:
   - **Existing users**: Go to [OKX.com](https://www.okx.com) and log in
   - **New users**: Sign up at [OKX.com](https://okx.com/join/16742056) and complete account verification

2. **Open API Management**:
   - Navigate directly to: [https://www.okx.com/account/my-api](https://www.okx.com/account/my-api)

3. **Create Your API Key**:
   - Click **"Create API Key"**
   - Enter a descriptive name (e.g., "MCP Server")
   - Create and save a secure **passphrase** (you'll need this later)

4. **Set Read-Only Permissions**:
   - **Read**: ✅ **Enable** (required for portfolio access)
   - **Trade**: ❌ **Disable** (not needed for this MCP server)
   - **Withdraw**: ❌ **Disable** (not needed for this MCP server)

5. **Generate and Copy Credentials**:
   - Click **"Submit All"** to create the API key
   - Click **"Show info"** to reveal your credentials
   - Click **"Copy API key info"** to copy all details
   
   **Your credentials will look like this:**
   ```
   apikey = "12345678-abcd-1234-efgh-123456789abc"
   secretkey = "ABCD1234EFGH5678IJKL9012MNOP3456"
   IP = ""
   API key name = "MCP Server"
   Permissions = "Read"
   ```

6. **Secure Your Credentials**:
   - Save the **API Key**, **Secret Key**, and **Passphrase** in a secure location
   - ⚠️ **Critical**: The Secret Key is only shown once - save it immediately!
   - These credentials will be used to configure Claude Desktop in the next step

### Step 2: Install Prerequisites

Before configuring Claude Desktop, you need to install Node.js.

#### Install Node.js

**Option 1: Download from Official Website**
1. Visit [https://nodejs.org](https://nodejs.org/download)
2. Download the **LTS (Long Term Support)** version for your operating system
3. Run the installer and follow the setup wizard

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

## Available Tools

This MCP server provides the following tools for AI assistants:

### Portfolio & Account Management

#### 1. Get Account Summary
- **Tool**: `get_account_summary`
- **Description**: Get aggregated portfolio metrics including total value and asset allocation
- **Parameters**: None

#### 2. Get Portfolio
- **Tool**: `get_portfolio`
- **Description**: Get detailed information about all assets in your account
- **Parameters**: None
- **Returns**: List of currencies with balances, available amounts, and USDT values

#### 3. Get Positions
- **Tool**: `get_positions`
- **Description**: Get all open derivative trading positions
- **Parameters**: None
- **Returns**: Position details including size, entry price, and unrealized P&L

#### 4. Get Open Orders
- **Tool**: `get_open_orders`
- **Description**: Get all currently open trading orders
- **Parameters**: None
- **Returns**: Order details including symbol, type, price, and status

#### 5. Get Order History
- **Tool**: `get_order_history`
- **Description**: Get historical filled orders for analysis
- **Parameters**:
  - `instId` (required): Instrument ID (e.g., "BTC-USDT")
  - `begin` (optional): Start timestamp
  - `end` (optional): End timestamp
- **Returns**: Historical order data with execution details

### Spot Trading

#### 6. Get Spot Instruments
- **Tool**: `get_spot_instruments`
- **Description**: Get available spot trading pairs and their specifications
- **Parameters**:
  - `instId` (optional): Specific instrument ID to filter
- **Returns**: Instrument details including min/max sizes, tick size, and trading state

#### 7. Get Spot Ticker
- **Tool**: `get_spot_ticker`
- **Description**: Get real-time market data for a spot trading pair
- **Parameters**:
  - `instId` (required): Trading pair (e.g., "BTC-USDT")
- **Returns**: Current price, bid/ask, 24h volume, and other market data

#### 8. Place Spot Order
- **Tool**: `place_spot_order`
- **Description**: Place a spot trading order
- **Parameters**:
  - `instId` (required): Trading pair (e.g., "BTC-USDT")
  - `side` (required): "buy" or "sell"
  - `ordType` (required): "market", "limit", "post_only", "fok", or "ioc"
  - `sz` (required): Quantity
  - `px` (conditional): Price (required for limit orders)
  - `tgtCcy` (optional): "base_ccy" or "quote_ccy"
  - `clOrdId` (optional): Client order ID
- **Returns**: Order result with order ID

#### 9. Cancel Spot Order
- **Tool**: `cancel_spot_order`
- **Description**: Cancel a pending spot order
- **Parameters**:
  - `instId` (required): Trading pair
  - `ordId` (optional): OKX order ID (use this OR clOrdId)
  - `clOrdId` (optional): Client order ID (use this OR ordId)
- **Returns**: Cancellation result

### Futures Trading

#### 10. Get Futures Instruments
- **Tool**: `get_futures_instruments`
- **Description**: Get available futures contracts and their specifications
- **Parameters**:
  - `uly` (optional): Underlying asset (e.g., "BTC-USD")
  - `instFamily` (optional): Instrument family
  - `instId` (optional): Specific instrument ID
- **Returns**: Contract specifications including leverage, expiration, and settlement details

#### 11. Get Futures Ticker
- **Tool**: `get_futures_ticker`
- **Description**: Get real-time market data for a futures contract
- **Parameters**:
  - `instId` (required): Contract ID (e.g., "BTC-USD-250328", "ETH-USDT-SWAP")
- **Returns**: Current price, bid/ask, 24h volume, and other market data

#### 12. Place Futures Order
- **Tool**: `place_futures_order`
- **Description**: Place a futures order with leverage support
- **Parameters**:
  - `instId` (required): Contract ID
  - `side` (required): "buy" or "sell"
  - `ordType` (required): "market", "limit", "post_only", "fok", or "ioc"
  - `sz` (required): Quantity in contracts
  - `px` (conditional): Price (required for limit orders)
  - `tdMode` (required): "cross" or "isolated"
  - `posSide` (optional): "long", "short", or "net"
  - `ccy` (optional): Margin currency
  - `clOrdId` (optional): Client order ID
  - `reduceOnly` (optional): Only reduce positions
- **Returns**: Order result with order ID

#### 13. Cancel Futures Order
- **Tool**: `cancel_futures_order`
- **Description**: Cancel a pending futures order
- **Parameters**:
  - `instId` (required): Contract ID
  - `ordId` (optional): OKX order ID (use this OR clOrdId)
  - `clOrdId` (optional): Client order ID (use this OR ordId)
- **Returns**: Cancellation result

#### 14. Get Futures Positions
- **Tool**: `get_futures_positions`
- **Description**: Get current futures positions with detailed metrics
- **Parameters**:
  - `instId` (optional): Filter by specific contract
  - `posId` (optional): Filter by position ID
- **Returns**: Position details including leverage, PnL, liquidation price, and margin

## Trading Documentation

For detailed information about trading features:

- **[Spot Trading Guide](docs/SPOT_TRADING.md)** - Complete guide to spot trading features
- **[Futures Trading Guide](docs/FUTURES_TRADING.md)** - Complete guide to futures trading with leverage

## Development

### Local Development

```bash
# Clone the repository
git clone https://github.com/maxbarinov/okx-mcp.git
cd okx-mcp

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your OKX API credentials

# Run in development mode
npm run dev
```

### Running as Background Daemon (macOS)

For local development, you can run the MCP server as a background daemon service using the included `run_dev.sh` script. This is useful for keeping the server running continuously while you work on other tasks.

#### Quick Start

```bash
# Make the script executable (first time only)
chmod +x run_dev.sh

# Start the server as a daemon
./run_dev.sh start
```

#### Available Commands

```bash
./run_dev.sh start    # Start the server in background
./run_dev.sh stop     # Stop the running server
./run_dev.sh restart  # Restart the server
./run_dev.sh status   # Check server status and view recent logs
./run_dev.sh logs     # Follow server logs in real-time
```

#### Features

- **Process Management**: Safely starts/stops the server with PID tracking
- **Log Management**: Separate log files for stdout (`okx-mcp.log`) and stderr (`okx-mcp.error.log`)
- **Auto-Build**: Automatically builds the project if needed before starting
- **Environment Loading**: Loads environment variables from `.env` file
- **Status Monitoring**: Check if the server is running and view recent activity
- **Graceful Shutdown**: Handles server shutdown with fallback to force kill if needed

#### Log Files

The daemon creates the following files:
- `.okx-mcp.pid` - Process ID file for tracking the running server
- `okx-mcp.log` - Standard output logs
- `okx-mcp.error.log` - Error logs

#### Usage Example

```bash
# Start the server
./run_dev.sh start

# Check if it's running
./run_dev.sh status

# View logs in real-time
./run_dev.sh logs

# Stop the server when done
./run_dev.sh stop
```

### Building

```bash
npm run build
```

### Project Structure

```
src/
├── services/
│   └── okxApiClient.ts    # OKX API client wrapper
└── tools/                # MCP tool implementations
    ├── get_account_summary.ts
    ├── get_portfolio.ts
    ├── get_positions.ts
    ├── get_open_orders.ts
    └── get_order_history.ts
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT

## Support

If you encounter any issues or have questions:

1. Check the [GitHub Issues](https://github.com/maxbarinov/okx-mcp/issues)
2. Create a new issue with detailed information about your problem
3. Include your environment details and error messages (without sensitive data)

## Related Projects

- [Model Context Protocol](https://modelcontextprotocol.io/)
- [xmcp Framework](https://xmcp.dev/)
- [OKX API Documentation](https://www.okx.com/docs-v5/en/)
