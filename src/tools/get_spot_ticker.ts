import { z } from 'zod';
import { type InferSchema } from 'xmcp';
import { OkxApiClient } from '../services/okxApiClient';

const okxApiClient = new OkxApiClient();

export const schema = {
  instId: z.string().describe('Trading pair symbol (e.g., BTC-USDT, ETH-USDT)'),
};

export const metadata = {
  name: 'get_spot_ticker',
  description:
    'Get current market data for a spot trading pair including last price, bid/ask, 24h volume, and price changes. ' +
    'Use this to check current market prices before placing orders.',
  annotations: {
    title: 'Get Spot Ticker',
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
  },
};

export default async function get_spot_ticker({
  instId,
}: InferSchema<typeof schema>) {
  try {
    const ticker = await okxApiClient.getSpotTicker(instId);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: true,
              ticker,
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
