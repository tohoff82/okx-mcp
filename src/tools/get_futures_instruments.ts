import { z } from 'zod';
import { type InferSchema } from 'xmcp';
import { OkxApiClient } from '../services/okxApiClient';

const okxApiClient = new OkxApiClient();

export const schema = {
  uly: z.string().optional().describe('Underlying asset (e.g., BTC-USD, ETH-USD)'),
  instFamily: z.string().optional().describe('Instrument family (e.g., BTC-USD)'),
  instId: z.string().optional().describe('Specific instrument ID (e.g., BTC-USD-250328)'),
};

export const metadata = {
  name: 'get_futures_instruments',
  description: 
    'Retrieve available futures trading instruments on OKX. Returns contract specifications including contract value, multiplier, settlement currency, ' +
    'leverage options, minimum/maximum order sizes, tick size, lot size, and expiration time. ' +
    'Filter by underlying asset, instrument family, or specific instrument ID.',
  annotations: {
    title: 'Get Futures Instruments',
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
  },
};

export default async function get_futures_instruments({
  uly,
  instFamily,
  instId,
}: InferSchema<typeof schema>) {
  try {
    const instruments = await okxApiClient.getFuturesInstruments({
      uly,
      instFamily,
      instId,
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: true,
              count: instruments.length,
              instruments,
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
