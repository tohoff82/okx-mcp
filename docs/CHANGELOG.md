# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.0] - 2025-11-11

### Added
- **Futures Trading Support**: Complete implementation of futures trading with leverage
  - `get_futures_instruments` - Retrieve available futures contracts and specifications
  - `get_futures_ticker` - Get real-time market data for futures contracts
  - `place_futures_order` - Place futures orders with leverage (cross/isolated margin)
  - `cancel_futures_order` - Cancel pending futures orders
  - `get_futures_positions` - Get detailed futures positions with PnL, leverage, and liquidation data
- Support for both dated futures and perpetual swaps (SWAP)
- Cross margin and isolated margin trading modes
- Hedge mode (separate long/short) and one-way mode (net position)
- Comprehensive futures trading documentation in `docs/FUTURES_TRADING.md`
- Enhanced API client with futures-specific methods in `okxApiClient.ts`

### Changed
- Updated README with futures trading tools and documentation links
- Enhanced API client architecture to support both spot and futures trading

### Technical Details
- Based on analysis of [tiagosiebler/okx-api](https://github.com/tiagosiebler/okx-api) npm package
- Implements OKX v5 REST API endpoints for futures trading
- Supports all order types: market, limit, post_only, fok, ioc
- Full position management with leverage, margin, and liquidation tracking

## [0.2.0] - 2025-08-16

### Removed
- Removed `availableBalance` field from get_portfolio tool response

## [0.1.0] - 2025-08-15

### Added
- Initial release of OKX MCP server
- `get_portfolio` tool to retrieve account portfolio information
- `get_open_orders` tool to retrieve open orders
- `get_order_history` tool to retrieve order history
- `get_positions` tool to retrieve current positions
- `get_account_summary` tool to retrieve account summary
- OKX API client integration
