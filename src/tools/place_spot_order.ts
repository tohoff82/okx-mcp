import { z } from 'zod';
import { type InferSchema } from 'xmcp';
import { OkxApiClient } from '../services/okxApiClient';

const okxApiClient = new OkxApiClient();

export const schema = {
  instId: z.string().describe('Trading pair symbol (e.g., BTC-USDT, ETH-USDT)'),
  side: z.enum(['buy', 'sell']).describe('Order side: buy or sell'),
  ordType: z.enum(['market', 'limit', 'post_only', 'fok', 'ioc']).describe(
    'Order type: market (immediate execution), limit (price specified), post_only (maker only), fok (fill or kill), ioc (immediate or cancel)'
  ),
  sz: z.string().describe('Quantity to buy or sell'),
  px: z.string().optional().describe('Price per unit (required for limit orders, not used for market orders)'),
  tgtCcy: z.enum(['base_ccy', 'quote_ccy']).optional().describe(
    'Target currency for size: base_ccy (e.g., BTC in BTC-USDT) or quote_ccy (e.g., USDT in BTC-USDT). Default is base_ccy.'
  ),
  clOrdId: z.string().optional().describe('Client-supplied order ID (max 32 characters)'),
};

export const metadata = {
  name: 'place_spot_order',
  description: 
    'Place a spot trading order on OKX. Supports market orders (immediate execution at current price) and limit orders (execution at specified price or better). ' +
    'Market orders execute immediately. Limit orders can use post_only (maker only), fok (fill or kill), or ioc (immediate or cancel). ' +
    'Returns order details including orderId for tracking.',
  annotations: {
    title: 'Place Spot Order',
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
  },
};

export default async function place_spot_order({
  instId,
  side,
  ordType,
  sz,
  px,
  tgtCcy,
  clOrdId,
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

    const result = await okxApiClient.placeSpotOrder({
      instId,
      side,
      ordType,
      sz,
      px,
      tgtCcy: tgtCcy || 'base_ccy',
      clOrdId,
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: true,
              order: result,
              message: `${side.toUpperCase()} order placed successfully for ${instId}`,
            },
            null,
            2
          ),
        },
      ],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'An unknown error occurred';
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: false,
              error: message,
            },
            null,
            2
          ),
        },
      ],
    };
  }
}
