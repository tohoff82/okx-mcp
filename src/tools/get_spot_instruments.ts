import { z } from 'zod';
import { type InferSchema } from 'xmcp';
import { OkxApiClient } from '../services/okxApiClient';

const okxApiClient = new OkxApiClient();

export const schema = {
  instId: z.string().optional().describe('Specific trading pair (e.g., BTC-USDT). If not provided, returns all spot instruments.'),
};

export const metadata = {
  name: 'get_spot_instruments',
  description:
    'Get trading rules and specifications for spot instruments including minimum order size, tick size, and trading status. ' +
    'Use this to understand trading constraints before placing orders.',
  annotations: {
    title: 'Get Spot Instruments',
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
  },
};

export default async function get_spot_instruments({
  instId,
}: InferSchema<typeof schema>) {
  try {
    const instruments = await okxApiClient.getSpotInstruments(instId);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: true,
              instruments,
              count: Array.isArray(instruments) ? instruments.length : 1,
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
