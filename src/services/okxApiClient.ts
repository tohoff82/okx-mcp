import { RestClient } from "okx-api";

const API_KEY = process.env.OKX_API_KEY;
const API_SECRET = process.env.OKX_API_SECRET;
const API_PASSPHRASE = process.env.OKX_API_PASSPHRASE;

// Validate API credentials exist
if (!API_KEY || !API_SECRET || !API_PASSPHRASE) {
  throw new Error("OKX API credentials are not set in the .env file");
}

// Validate API credential formats
const API_KEY_REGEX = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const API_SECRET_BASE64_REGEX = /^[A-Za-z0-9+/]{40,}={0,2}$/;
const API_SECRET_HEX_REGEX = /^[A-F0-9]{32,}$/;

if (!API_KEY_REGEX.test(API_KEY)) {
  throw new Error("Invalid OKX API Key format. Expected UUID format.");
}

// Accept both base64 (production) and hex (demo/testnet) API secret formats
if (!API_SECRET_BASE64_REGEX.test(API_SECRET) && !API_SECRET_HEX_REGEX.test(API_SECRET)) {
  throw new Error("Invalid OKX API Secret format. Expected base64 or hex string.");
}

if (API_PASSPHRASE.length < 8 || API_PASSPHRASE.length > 32) {
  throw new Error("Invalid OKX API Passphrase. Must be between 8-32 characters.");
}

const client = new RestClient({
  apiKey: API_KEY,
  apiSecret: API_SECRET,
  apiPass: API_PASSPHRASE,
});

// Rate limiting implementation
class RateLimiter {
  private requests: number[] = [];
  private readonly maxRequests: number;
  private readonly timeWindow: number;

  constructor(maxRequests: number = 10, timeWindowMs: number = 1000) {
    this.maxRequests = maxRequests;
    this.timeWindow = timeWindowMs;
  }

  async checkLimit(): Promise<void> {
    const now = Date.now();
    // Remove requests older than the time window
    this.requests = this.requests.filter(
      (timestamp) => now - timestamp < this.timeWindow
    );

    if (this.requests.length >= this.maxRequests) {
      const oldestRequest = this.requests[0];
      const waitTime = this.timeWindow - (now - oldestRequest);
      throw new Error(
        `Rate limit exceeded. Please wait ${Math.ceil(
          waitTime / 1000
        )} seconds before making another request.`
      );
    }

    this.requests.push(now);
  }
}

const rateLimiter = new RateLimiter(10, 1000); // 10 requests per second

export class OkxApiClient {
  async getPortfolio() {
    await rateLimiter.checkLimit();
    try {
      const response = await client.getBalance();
      const details = response[0].details;
      const portfolio = [];

      for (const item of details) {
        const ccy = item.ccy;
        let usdtValue = 0;
        if (ccy !== "USDT") {
          try {
            const tickerResponse = await client.getTicker({
              instId: `${ccy}-USDT`,
            });
            if (tickerResponse.length > 0) {
              usdtValue = parseFloat(tickerResponse[0].last);
            }
          } catch (error) {
            // ignore errors for tickers that don't exist
          }
        }

        portfolio.push({
          currency: ccy,
          totalBalance: parseFloat(item.eq),
          frozenBalance: parseFloat(item.frozenBal),
          usdtValue:
            ccy === "USDT"
              ? parseFloat(item.eq)
              : parseFloat(item.eq) * usdtValue,
        });
      }
      return portfolio;
    } catch (error) {
      console.error("Error fetching portfolio:", error);
      throw error;
    }
  }

  async getOpenOrders() {
    await rateLimiter.checkLimit();
    try {
      const response = await client.getOrderList();
      return response.map((order) => ({
        orderId: order.ordId,
        symbol: order.instId,
        type: order.ordType,
        price: parseFloat(order.px),
        amount: parseFloat(order.sz),
        side: order.side,
        status: order.state,
      }));
    } catch (error) {
      console.error("Error fetching open orders:", error);
      throw error;
    }
  }

  async getOrderHistory(instId: string, begin?: number, end?: number) {
    await rateLimiter.checkLimit();
    try {
      const response = await client.getOrderHistory({
        instType: "SPOT",
        instId,
        begin: begin?.toString(),
        end: end?.toString(),
      });
      return response.map((order) => ({
        orderId: order.ordId,
        symbol: order.instId,
        price: parseFloat(order.avgPx),
        amount: parseFloat(order.sz),
        side: order.side,
        realizedPnl: parseFloat(order.pnl),
      }));
    } catch (error) {
      console.error("Error fetching order history:", error);
      throw error;
    }
  }

  async getPositions() {
    await rateLimiter.checkLimit();
    try {
      const response = await client.getPositions();
      return response.map((position) => ({
        symbol: position.instId,
        size: parseFloat(position.pos),
        entryPrice: parseFloat(position.avgPx),
        unrealizedPnl: parseFloat(position.upl),
        margin: parseFloat(position.margin),
      }));
    } catch (error) {
      console.error("Error fetching positions:", error);
      throw error;
    }
  }

  async getAccountSummary() {
    try {
      const portfolio = await this.getPortfolio();
      const openOrders = await this.getOpenOrders();
      const positions = await this.getPositions();

      const totalValueUsdt = portfolio.reduce(
        (acc, item) => acc + item.usdtValue,
        0
      );
      const allocation = portfolio.map((item) => ({
        currency: item.currency,
        allocation: item.usdtValue / totalValueUsdt,
      }));

      return {
        totalPortfolioValueUSDT: totalValueUsdt,
        allocationByAsset: allocation,
        numberOfOpenOrders: openOrders.length,
        numberOfOpenPositions: positions.length,
      };
    } catch (error) {
      console.error("Error fetching account summary:", error);
      throw error;
    }
  }
}
