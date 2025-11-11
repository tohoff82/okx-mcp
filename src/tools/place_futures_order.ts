import { z } from 'zod';
import { type InferSchema } from 'xmcp';
import { OkxApiClient } from '../services/okxApiClient';

const okxApiClient = new OkxApiClient();

export const schema = {
  instId: z.string().describe('Futures contract ID (e.g., BTC-USD-250328, ETH-USDT-SWAP)'),
  side: z.enum(['buy', 'sell']).describe('Order side: buy (open long/close short) or sell (open short/close long)'),
  ordType: z.enum(['market', 'limit', 'post_only', 'fok', 'ioc']).describe(
    'Order type: market (immediate execution), limit (price specified), post_only (maker only), fok (fill or kill), ioc (immediate or cancel)'
  ),
  sz: z.string().describe('Quantity to buy or sell in contracts'),
  px: z.string().optional().describe('Price per contract (required for limit orders, not used for market orders)'),
  tdMode: z.enum(['cross', 'isolated']).describe('Trade mode: cross (cross margin) or isolated (isolated margin)'),
  posSide: z.enum(['long', 'short', 'net']).optional().describe(
    'Position side in hedge mode: long, short, or net (one-way mode). Default is net.'
  ),
  ccy: z.string().optional().describe('Margin currency (only applicable for single-currency margin mode for USDT/USDC perpetual swaps)'),
  clOrdId: z.string().optional().describe('Client-supplied order ID (max 32 characters)'),
  reduceOnly: z.boolean().optional().describe('Whether the order reduces position only. Cannot open new positions when true.'),
};

export const metadata = {
  name: 'place_futures_order',
  description: 
    'Place a futures trading order on OKX with leverage support. Supports both dated futures and perpetual swaps. ' +
    'Choose between cross margin (using all available margin) or isolated margin (limiting risk per position). ' +
    'Market orders execute immediately at best available price. Limit orders can use post_only (maker only), fok (fill or kill), or ioc (immediate or cancel). ' +
    'Use posSide for hedge mode (separate long/short positions) or net for one-way mode. ' +
    'Returns order details including orderId for tracking. Use reduceOnly to close positions without opening new ones.',
  annotations: {
    title: 'Place Futures Order',
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
  },
};

export default async function place_futures_order({
  instId,
  side,
  ordType,
  sz,
  px,
  tdMode,
  posSide,
  ccy,
  clOrdId,
  reduceOnly,
}: InferSchema<typeof schema>) {
  try {
    // Validate that limit orders have a price
    if (ordType !== 'market' && !px) {
      throw new Error('Price (px) is required for limit orders');
    }

    // Validate that market orders don't have a price
    if (ordType === 'market' && px) {
      throw new Error('Price (px) should not be provided for market orders');
    }

    const result = await okxApiClient.placeFuturesOrder({
      instId,
      side,
      ordType,
      sz,
      px,
      tdMode,
      posSide,
      ccy,
      clOrdId,
      reduceOnly,
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: true,
              order: result,
              message: `${side.toUpperCase()} futures order placed successfully for ${instId}`,
            },
            null,
            2
          ),
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: false,
              error: error instanceof Error ? error.message : String(error),
            },
            null,
            2
          ),
        },
      ],
      isError: true,
    };
  }
}
