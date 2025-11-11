# Spot Trading Tools

This document describes the new spot trading tools added to the OKX MCP server.

## Overview

Based on analysis of the official [okx-api library](https://github.com/tiagosiebler/okx-api), the following spot trading tools have been implemented:

## New Tools

### 1. `place_spot_order`

**Description:** Place a spot trading order on OKX with support for market and limit orders.

**Parameters:**
- `instId` (required): Trading pair symbol (e.g., `BTC-USDT`, `ETH-USDT`)
- `side` (required): Order side - `buy` or `sell`
- `ordType` (required): Order type:
  - `market`: Immediate execution at current market price
  - `limit`: Execution at specified price or better
  - `post_only`: Maker-only order (no taker orders)
  - `fok`: Fill or Kill (must fill completely or cancel)
  - `ioc`: Immediate or Cancel (fill what's available, cancel rest)
- `sz` (required): Quantity to buy or sell
- `px` (optional): Price per unit (required for limit orders, not used for market)
- `tgtCcy` (optional): Target currency for size - `base_ccy` or `quote_ccy` (default: `base_ccy`)
- `clOrdId` (optional): Client-supplied order ID (max 32 characters)

**Example Usage:**
```typescript
// Market buy order
{
  "instId": "BTC-USDT",
  "side": "buy",
  "ordType": "market",
  "sz": "100",
  "tgtCcy": "quote_ccy"  // 100 USDT worth of BTC
}

// Limit sell order
{
  "instId": "BTC-USDT",
  "side": "sell",
  "ordType": "limit",
  "sz": "0.001",
  "px": "95000",
  "tgtCcy": "base_ccy"  // Sell 0.001 BTC at $95,000
}
```

---

### 2. `cancel_spot_order`

**Description:** Cancel an open spot order.

**Parameters:**
- `instId` (required): Trading pair symbol
- `ordId` (optional): OKX order ID
- `clOrdId` (optional): Client-supplied order ID

**Note:** You must provide either `ordId` or `clOrdId`.

**Example Usage:**
```typescript
{
  "instId": "BTC-USDT",
  "ordId": "123456789"
}
```

---

### 3. `get_spot_ticker`

**Description:** Get current market data for a spot trading pair.

**Parameters:**
- `instId` (required): Trading pair symbol

**Returns:**
- Last price, bid/ask prices, 24h volume, high/low prices, and more

**Example Usage:**
```typescript
{
  "instId": "BTC-USDT"
}
```

**Sample Response:**
```json
{
  "success": true,
  "ticker": {
    "instId": "BTC-USDT",
    "last": 94500.5,
    "askPx": 94501.0,
    "bidPx": 94500.0,
    "high24h": 95200.0,
    "low24h": 93800.0,
    "vol24h": 1234.56,
    ...
  }
}
```

---

### 4. `get_spot_instruments`

**Description:** Get trading rules and specifications for spot instruments.

**Parameters:**
- `instId` (optional): Specific trading pair (if omitted, returns all spot instruments)

**Returns:**
- Minimum/maximum order sizes, tick size, lot size, trading status

**Example Usage:**
```typescript
// Get specific instrument
{
  "instId": "BTC-USDT"
}

// Get all spot instruments
{}
```

**Sample Response:**
```json
{
  "success": true,
  "instruments": [
    {
      "instId": "BTC-USDT",
      "baseCcy": "BTC",
      "quoteCcy": "USDT",
      "minSz": 0.00001,
      "maxLmtSz": 9000,
      "maxMktSz": 1000,
      "tickSz": 0.1,
      "lotSz": 0.00000001,
      "state": "live"
    }
  ],
  "count": 1
}
```

---

## Implementation Details

### OkxApiClient Methods

The following methods were added to `src/services/okxApiClient.ts`:

1. **`placeSpotOrder(params)`** - Submits spot orders via `client.submitOrder()`
2. **`cancelSpotOrder(params)`** - Cancels orders via `client.cancelOrder()`
3. **`getSpotTicker(instId)`** - Fetches ticker data via `client.getTicker()`
4. **`getSpotInstruments(instId?)`** - Retrieves instrument specs via `client.getInstruments()`

All methods include:
- Rate limiting protection (10 requests/second)
- Proper error handling
- Type-safe responses

### Safety Features

1. **Validation**: Order types are validated before submission
2. **Rate Limiting**: All API calls respect the 10 req/sec limit
3. **Error Handling**: Comprehensive error messages returned to users
4. **Idempotency**: Cancel operations are idempotent
5. **Destructive Hints**: Trading operations marked as destructive for user awareness

---

## Testing Recommendations

Before using in production:

1. Test with small amounts first
2. Verify instrument trading rules with `get_spot_instruments`
3. Check current prices with `get_spot_ticker` before placing orders
4. Use demo/testnet API keys for initial testing
5. Monitor order status with existing `get_open_orders` tool

---

## Related Tools

Existing tools that complement spot trading:

- `get_portfolio` - View current balances
- `get_open_orders` - Check active orders
- `get_order_history` - Review past trades
- `get_account_summary` - Overview of account status

---

## References

- [OKX API Documentation](https://www.okx.com/docs-v5/en/#rest-api)
- [okx-api GitHub Repository](https://github.com/tiagosiebler/okx-api)
- [REST API Trading Endpoints](https://www.okx.com/docs-v5/en/#order-book-trading-trade)
