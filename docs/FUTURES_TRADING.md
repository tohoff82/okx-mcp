# Futures Trading with OKX MCP Server

This document provides comprehensive information about futures trading capabilities in the OKX MCP Server.

## Overview

The OKX MCP Server now supports **futures trading** with full leverage capabilities. This includes both **dated futures** contracts and **perpetual swaps** (SWAP). You can trade with leverage using either cross margin or isolated margin modes.

## Available Tools

### 1. get_futures_instruments

Retrieve available futures trading instruments and their specifications.

**Parameters:**
- `uly` (optional): Underlying asset (e.g., "BTC-USD", "ETH-USD")
- `instFamily` (optional): Instrument family (e.g., "BTC-USD")
- `instId` (optional): Specific instrument ID (e.g., "BTC-USD-250328")

**Returns:**
- `instId`: Instrument identifier (e.g., "BTC-USD-250328", "ETH-USDT-SWAP")
- `uly`: Underlying asset
- `instFamily`: Instrument family
- `ctVal`: Contract value (e.g., 100 USD per contract)
- `ctMult`: Contract multiplier
- `ctValCcy`: Contract value currency
- `settleCcy`: Settlement currency
- `minSz`: Minimum order size
- `maxLmtSz`: Maximum limit order size
- `maxMktSz`: Maximum market order size
- `tickSz`: Tick size (minimum price increment)
- `lotSz`: Lot size (minimum size increment)
- `lever`: Available leverage ratios (e.g., "1,2,3,5,10,20,50,75,100,125")
- `state`: Trading state ("live", "suspend", "preopen")
- `listTime`: Listing timestamp
- `expTime`: Expiration timestamp (for dated futures)
- `instType`: "FUTURES"

**Example:**
```typescript
// Get all BTC futures
const btcFutures = await get_futures_instruments({ uly: "BTC-USD" });

// Get a specific contract
const contract = await get_futures_instruments({ instId: "BTC-USD-250328" });

// Get all futures
const allFutures = await get_futures_instruments({});
```

### 2. get_futures_ticker

Get real-time market data for a futures contract.

**Parameters:**
- `instId` (required): Futures contract ID (e.g., "BTC-USD-250328", "ETH-USDT-SWAP")

**Returns:**
- `instId`: Instrument identifier
- `last`: Last traded price
- `lastSz`: Last traded size
- `askPx`: Best ask price
- `askSz`: Best ask size
- `bidPx`: Best bid price
- `bidSz`: Best bid size
- `open24h`: 24-hour open price
- `high24h`: 24-hour high price
- `low24h`: 24-hour low price
- `vol24h`: 24-hour volume in contracts
- `volCcy24h`: 24-hour volume in currency
- `timestamp`: Ticker timestamp

**Example:**
```typescript
// Get ticker for BTC futures
const ticker = await get_futures_ticker({ instId: "BTC-USD-250328" });

// Get ticker for ETH perpetual swap
const perpTicker = await get_futures_ticker({ instId: "ETH-USDT-SWAP" });
```

### 3. place_futures_order

Place a futures order with leverage support.

**Parameters:**
- `instId` (required): Futures contract ID (e.g., "BTC-USD-250328", "ETH-USDT-SWAP")
- `side` (required): "buy" (open long/close short) or "sell" (open short/close long)
- `ordType` (required): "market", "limit", "post_only", "fok", or "ioc"
- `sz` (required): Quantity in contracts (e.g., "1", "10")
- `px` (conditional): Price per contract (required for limit orders)
- `tdMode` (required): "cross" (cross margin) or "isolated" (isolated margin)
- `posSide` (optional): "long", "short", or "net" (default: "net" for one-way mode)
- `ccy` (optional): Margin currency (for single-currency margin perpetuals)
- `clOrdId` (optional): Client order ID (max 32 characters)
- `reduceOnly` (optional): true to only reduce existing positions

**Trade Modes:**
- **Cross Margin (`cross`)**: Uses all available margin in your account. Higher capital efficiency but liquidation affects entire account.
- **Isolated Margin (`isolated`)**: Uses only the margin allocated to this position. Limits risk to position margin.

**Position Modes:**
- **Net Mode (`net`)**: One-way mode. Buy increases position, sell decreases it.
- **Hedge Mode (`long`/`short`)**: Separate long and short positions. Allows holding both simultaneously.

**Order Types:**
- **market**: Executes immediately at best available price
- **limit**: Executes at specified price or better
- **post_only**: Only makes liquidity (maker), never takes (rejected if would match immediately)
- **fok**: Fill or kill - executes completely or cancels
- **ioc**: Immediate or cancel - executes what's available, cancels rest

**Returns:**
- `ordId`: OKX order ID
- `clOrdId`: Client order ID (if provided)
- `sCode`: Status code ("0" for success)
- `sMsg`: Status message
- `timestamp`: Order timestamp

**Example:**
```typescript
// Open a long position with 10x leverage (cross margin)
const longOrder = await place_futures_order({
  instId: "BTC-USD-250328",
  side: "buy",
  ordType: "market",
  sz: "1",
  tdMode: "cross",
  posSide: "long"
});

// Open a short position with isolated margin
const shortOrder = await place_futures_order({
  instId: "ETH-USDT-SWAP",
  side: "sell",
  ordType: "limit",
  sz: "10",
  px: "3500",
  tdMode: "isolated",
  posSide: "short"
});

// Close a position (reduce only)
const closeOrder = await place_futures_order({
  instId: "BTC-USD-250328",
  side: "sell",
  ordType: "market",
  sz: "1",
  tdMode: "cross",
  posSide: "long",
  reduceOnly: true
});
```

### 4. cancel_futures_order

Cancel a pending futures order.

**Parameters:**
- `instId` (required): Futures contract ID
- `ordId` (optional): OKX order ID (use this OR clOrdId)
- `clOrdId` (optional): Client order ID (use this OR ordId)

**Returns:**
- `ordId`: Cancelled order ID
- `clOrdId`: Client order ID (if applicable)
- `sCode`: Status code
- `sMsg`: Status message

**Example:**
```typescript
// Cancel by OKX order ID
await cancel_futures_order({
  instId: "BTC-USD-250328",
  ordId: "542342823427649536"
});

// Cancel by client order ID
await cancel_futures_order({
  instId: "BTC-USD-250328",
  clOrdId: "my-order-123"
});
```

### 5. get_futures_positions

Retrieve current futures positions with detailed metrics.

**Parameters:**
- `instId` (optional): Filter by specific contract
- `posId` (optional): Filter by specific position ID

**Returns (for each position):**
- `instId`: Instrument identifier
- `instType`: "FUTURES"
- `mgnMode`: Margin mode ("cross" or "isolated")
- `posId`: Position ID
- `posSide`: Position side ("long", "short", or "net")
- `pos`: Position size in contracts
- `availPos`: Available position that can be closed
- `avgPx`: Average entry price
- `upl`: Unrealized profit/loss
- `uplRatio`: Unrealized PnL ratio
- `lever`: Current leverage
- `liqPx`: Liquidation price
- `markPx`: Mark price
- `margin`: Position margin
- `mgnRatio`: Margin ratio
- `imr`: Initial margin requirement
- `mmr`: Maintenance margin requirement
- `ccy`: Position currency
- `notionalUsd`: Notional value in USD
- `adl`: Auto-deleveraging indicator (1-5, 5 is highest risk)
- `last`: Last price
- Greeks (deltaBS, deltaPA, gammaBS, gammaPA, etc.)
- `cTime`: Creation time
- `uTime`: Update time

**Example:**
```typescript
// Get all futures positions
const positions = await get_futures_positions({});

// Get positions for specific contract
const btcPositions = await get_futures_positions({ 
  instId: "BTC-USD-250328" 
});

// Get specific position
const position = await get_futures_positions({ 
  posId: "123456789" 
});
```

## Trading Strategies

### Long Position (Bullish)
1. Use `get_futures_instruments` to find available contracts
2. Check `get_futures_ticker` for current price
3. Place buy order with `place_futures_order`:
   - `side: "buy"`
   - `posSide: "long"` (hedge mode) or `"net"` (one-way mode)
4. Monitor with `get_futures_positions`
5. Close with sell order (same `posSide` and `reduceOnly: true`)

### Short Position (Bearish)
1. Use `get_futures_instruments` to find available contracts
2. Check `get_futures_ticker` for current price
3. Place sell order with `place_futures_order`:
   - `side: "sell"`
   - `posSide: "short"` (hedge mode) or `"net"` (one-way mode)
4. Monitor with `get_futures_positions`
5. Close with buy order (same `posSide` and `reduceOnly: true`)

### Risk Management
- Start with **isolated margin** to limit risk per position
- Use **lower leverage** (2-5x) for safer trading
- Set **stop-loss** orders to protect capital
- Monitor **liquidation price** (`liqPx`) closely
- Watch **ADL indicator** - positions with ADL 4-5 may be deleveraged in extreme market conditions

## Contract Types

### Dated Futures
- Fixed expiration date (e.g., "BTC-USD-250328" expires March 28, 2025)
- Settled at expiration
- Format: `{COIN}-{QUOTE}-{YYMMDD}`
- Example: `BTC-USD-250328`, `ETH-USDT-250627`

### Perpetual Swaps (SWAP)
- No expiration date
- Funding rate mechanism
- Format: `{COIN}-{QUOTE}-SWAP`
- Example: `BTC-USDT-SWAP`, `ETH-USD-SWAP`

### Inverse vs Linear Contracts
- **Inverse (USD)**: Quoted in USD, settled in crypto (e.g., BTC-USD-SWAP)
- **Linear (USDT)**: Quoted and settled in stablecoin (e.g., BTC-USDT-SWAP)

## Leverage and Margin

### Setting Leverage
Leverage is set at the account or position level through the OKX web interface or API. Check available leverage ratios in `get_futures_instruments` response.

### Margin Calculation
- **Initial Margin** = Notional Value / Leverage
- **Maintenance Margin** = Required to keep position open (lower than initial margin)
- **Liquidation** occurs when equity falls below maintenance margin

### Example
- Open 1 BTC-USD contract at 50,000 USD with 10x leverage
- Contract Value = 100 USD (standard BTC-USD contract)
- Position Notional = 100 USD
- Initial Margin Required = 100 / 10 = 10 USD

## Best Practices

1. **Start Small**: Test with small positions first
2. **Use Stop-Loss**: Always set stop-loss orders
3. **Monitor Positions**: Check `get_futures_positions` regularly
4. **Understand Funding**: For perpetual swaps, monitor funding rates
5. **Risk Management**: Never risk more than 1-2% of capital per trade
6. **Isolated Margin**: Use isolated margin until experienced
7. **Liquidation Awareness**: Keep equity well above maintenance margin
8. **Market Volatility**: Reduce leverage during high volatility

## Error Handling

All tools return errors in a standardized format:
```json
{
  "success": false,
  "error": "Error message here"
}
```

Common errors:
- Insufficient margin
- Invalid contract ID
- Order size below minimum
- Position already exists (in isolated mode)
- Liquidation in progress

## Rate Limits

The OKX API has rate limits (10 requests per second by default). The client automatically handles rate limiting and will throw an error if limits are exceeded.

## Security Notes

⚠️ **Important Security Considerations:**

1. **High Risk**: Futures trading with leverage can lead to significant losses
2. **Liquidation**: Positions can be liquidated if market moves against you
3. **Funding Rates**: Perpetual swaps have funding rates that can impact profitability
4. **API Keys**: Keep API keys secure with appropriate permissions
5. **Start Small**: Practice with small amounts before scaling up

## Additional Resources

- [OKX Futures Trading Guide](https://www.okx.com/help/futures-trading-guide)
- [OKX API Documentation](https://www.okx.com/docs-v5/en/)
- [Understanding Leverage](https://www.okx.com/help/what-is-leverage)
- [Margin Modes Explained](https://www.okx.com/help/margin-modes)

## Support

For issues or questions:
1. Check error messages carefully
2. Verify API credentials and permissions
3. Ensure sufficient account balance
4. Review OKX API status page
5. Check instrument trading state (`state` field)
