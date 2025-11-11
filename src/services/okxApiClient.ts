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

  // Spot Trading Methods
  
  async placeSpotOrder(params: {
    instId: string;
    side: 'buy' | 'sell';
    ordType: 'market' | 'limit' | 'post_only' | 'fok' | 'ioc';
    sz: string;
    px?: string;
    tgtCcy?: 'base_ccy' | 'quote_ccy';
    clOrdId?: string;
  }) {
    await rateLimiter.checkLimit();
    try {
      const response = await client.submitOrder({
        instId: params.instId,
        tdMode: 'cash',
        side: params.side,
        ordType: params.ordType,
        sz: params.sz,
        px: params.px,
        tgtCcy: params.tgtCcy,
        clOrdId: params.clOrdId,
      });
      
      // OKX returns an array with one order result
      const orderResult = response[0];
      
      return {
        ordId: orderResult.ordId,
        clOrdId: orderResult.clOrdId,
        tag: orderResult.tag,
        sCode: orderResult.sCode,
        sMsg: orderResult.sMsg,
        timestamp: orderResult.ts,
      };
    } catch (error) {
      console.error("Error placing spot order:", error);
      throw error;
    }
  }

  async cancelSpotOrder(params: {
    instId: string;
    ordId?: string;
    clOrdId?: string;
  }) {
    await rateLimiter.checkLimit();
    try {
      const response = await client.cancelOrder({
        instId: params.instId,
        ordId: params.ordId,
        clOrdId: params.clOrdId,
      });
      
      // OKX returns an array with one cancellation result
      const cancelResult = response[0];
      
      return {
        ordId: cancelResult.ordId,
        clOrdId: cancelResult.clOrdId,
        sCode: cancelResult.sCode,
        sMsg: cancelResult.sMsg,
      };
    } catch (error) {
      console.error("Error cancelling spot order:", error);
      throw error;
    }
  }

  async getSpotTicker(instId: string) {
    await rateLimiter.checkLimit();
    try {
      const response = await client.getTicker({
        instId,
      });
      
      const ticker = response[0];
      
      return {
        instId: ticker.instId,
        last: parseFloat(ticker.last),
        lastSz: parseFloat(ticker.lastSz),
        askPx: parseFloat(ticker.askPx),
        askSz: parseFloat(ticker.askSz),
        bidPx: parseFloat(ticker.bidPx),
        bidSz: parseFloat(ticker.bidSz),
        open24h: parseFloat(ticker.open24h),
        high24h: parseFloat(ticker.high24h),
        low24h: parseFloat(ticker.low24h),
        vol24h: parseFloat(ticker.vol24h),
        volCcy24h: parseFloat(ticker.volCcy24h),
        sodUtc0: parseFloat(ticker.sodUtc0),
        sodUtc8: parseFloat(ticker.sodUtc8),
        timestamp: ticker.ts,
      };
    } catch (error) {
      console.error("Error fetching spot ticker:", error);
      throw error;
    }
  }

  async getSpotInstruments(instId?: string) {
    await rateLimiter.checkLimit();
    try {
      const response = await client.getInstruments({
        instType: 'SPOT',
        instId,
      });
      
      return response.map((instrument) => ({
        instId: instrument.instId,
        baseCcy: instrument.baseCcy,
        quoteCcy: instrument.quoteCcy,
        minSz: parseFloat(instrument.minSz),
        maxLmtSz: parseFloat(instrument.maxLmtSz),
        maxMktSz: parseFloat(instrument.maxMktSz),
        tickSz: parseFloat(instrument.tickSz),
        lotSz: parseFloat(instrument.lotSz),
        state: instrument.state,
        instType: instrument.instType,
      }));
    } catch (error) {
      console.error("Error fetching spot instruments:", error);
      throw error;
    }
  }

  // Futures Trading Methods
  
  async getFuturesInstruments(params: {
    uly?: string;
    instFamily?: string;
    instId?: string;
  } = {}) {
    await rateLimiter.checkLimit();
    try {
      const response = await client.getInstruments({
        instType: 'FUTURES',
        ...params,
      });
      
      return response.map((instrument) => ({
        instId: instrument.instId,
        uly: instrument.uly,
        instFamily: instrument.instFamily,
        ctVal: parseFloat(instrument.ctVal),
        ctMult: parseFloat(instrument.ctMult),
        ctValCcy: instrument.ctValCcy,
        settleCcy: instrument.settleCcy,
        minSz: parseFloat(instrument.minSz),
        maxLmtSz: parseFloat(instrument.maxLmtSz),
        maxMktSz: parseFloat(instrument.maxMktSz),
        tickSz: parseFloat(instrument.tickSz),
        lotSz: parseFloat(instrument.lotSz),
        lever: instrument.lever,
        state: instrument.state,
        listTime: instrument.listTime,
        expTime: instrument.expTime,
        instType: instrument.instType,
      }));
    } catch (error) {
      console.error("Error fetching futures instruments:", error);
      throw error;
    }
  }

  async getFuturesTicker(instId: string) {
    await rateLimiter.checkLimit();
    try {
      const response = await client.getTicker({
        instId,
      });
      
      const ticker = response[0];
      
      return {
        instId: ticker.instId,
        last: parseFloat(ticker.last),
        lastSz: parseFloat(ticker.lastSz),
        askPx: parseFloat(ticker.askPx),
        askSz: parseFloat(ticker.askSz),
        bidPx: parseFloat(ticker.bidPx),
        bidSz: parseFloat(ticker.bidSz),
        open24h: parseFloat(ticker.open24h),
        high24h: parseFloat(ticker.high24h),
        low24h: parseFloat(ticker.low24h),
        vol24h: parseFloat(ticker.vol24h),
        volCcy24h: parseFloat(ticker.volCcy24h),
        timestamp: ticker.ts,
      };
    } catch (error) {
      console.error("Error fetching futures ticker:", error);
      throw error;
    }
  }

  async placeFuturesOrder(params: {
    instId: string;
    side: 'buy' | 'sell';
    ordType: 'market' | 'limit' | 'post_only' | 'fok' | 'ioc';
    sz: string;
    px?: string;
    posSide?: 'long' | 'short' | 'net';
    tdMode: 'cross' | 'isolated';
    ccy?: string;
    clOrdId?: string;
    reduceOnly?: boolean;
  }) {
    await rateLimiter.checkLimit();
    try {
      const response = await client.submitOrder({
        instId: params.instId,
        tdMode: params.tdMode,
        side: params.side,
        ordType: params.ordType,
        sz: params.sz,
        px: params.px,
        posSide: params.posSide,
        ccy: params.ccy,
        clOrdId: params.clOrdId,
        reduceOnly: params.reduceOnly,
      });
      
      const orderResult = response[0];
      
      return {
        ordId: orderResult.ordId,
        clOrdId: orderResult.clOrdId,
        tag: orderResult.tag,
        sCode: orderResult.sCode,
        sMsg: orderResult.sMsg,
        timestamp: orderResult.ts,
      };
    } catch (error) {
      console.error("Error placing futures order:", error);
      throw error;
    }
  }

  async cancelFuturesOrder(params: {
    instId: string;
    ordId?: string;
    clOrdId?: string;
  }) {
    await rateLimiter.checkLimit();
    try {
      const response = await client.cancelOrder({
        instId: params.instId,
        ordId: params.ordId,
        clOrdId: params.clOrdId,
      });
      
      const cancelResult = response[0];
      
      return {
        ordId: cancelResult.ordId,
        clOrdId: cancelResult.clOrdId,
        sCode: cancelResult.sCode,
        sMsg: cancelResult.sMsg,
      };
    } catch (error) {
      console.error("Error cancelling futures order:", error);
      throw error;
    }
  }

  async getFuturesPositions(params: {
    instType?: 'FUTURES';
    instId?: string;
    posId?: string;
  } = {}) {
    await rateLimiter.checkLimit();
    try {
      const response = await client.getPositions({
        instType: params.instType || 'FUTURES',
        instId: params.instId,
        posId: params.posId,
      });
      
      return response.map((position) => ({
        instId: position.instId,
        instType: position.instType,
        mgnMode: position.mgnMode,
        posId: position.posId,
        posSide: position.posSide,
        pos: parseFloat(position.pos),
        availPos: parseFloat(position.availPos),
        avgPx: parseFloat(position.avgPx),
        upl: parseFloat(position.upl),
        uplRatio: parseFloat(position.uplRatio),
        lever: parseFloat(position.lever),
        liqPx: parseFloat(position.liqPx),
        markPx: parseFloat(position.markPx),
        margin: parseFloat(position.margin),
        mgnRatio: parseFloat(position.mgnRatio),
        imr: parseFloat(position.imr),
        mmr: parseFloat(position.mmr),
        ccy: position.ccy,
        notionalUsd: parseFloat(position.notionalUsd),
        adl: position.adl,
        last: parseFloat(position.last),
        deltaBS: parseFloat(position.deltaBS),
        deltaPA: parseFloat(position.deltaPA),
        gammaBS: parseFloat(position.gammaBS),
        gammaPA: parseFloat(position.gammaPA),
        vegaBS: parseFloat(position.vegaBS),
        vegaPA: parseFloat(position.vegaPA),
        thetaBS: parseFloat(position.thetaBS),
        thetaPA: parseFloat(position.thetaPA),
        cTime: position.cTime,
        uTime: position.uTime,
      }));
    } catch (error) {
      console.error("Error fetching futures positions:", error);
      throw error;
    }
  }
}
