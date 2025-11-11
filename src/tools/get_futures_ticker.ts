import { z } from 'zod';
import { type InferSchema } from 'xmcp';
import { OkxApiClient } from '../services/okxApiClient';

const okxApiClient = new OkxApiClient();

export const schema = {
  instId: z.string().describe('Futures contract ID (e.g., BTC-USD-250328, ETH-USDT-SWAP)'),
};

export const metadata = {
  name: 'get_futures_ticker',
  description: 
    'Get real-time ticker data for a futures contract. Returns current price, bid/ask prices and sizes, ' +
    '24h high/low/volume, and other market data. Works for both dated futures and perpetual swaps.',
  annotations: {
    title: 'Get Futures Ticker',
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
  },
};

export default async function get_futures_ticker({
  instId,
}: InferSchema<typeof schema>) {
  try {
    const ticker = await okxApiClient.getFuturesTicker(instId);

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
