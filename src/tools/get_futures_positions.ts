import { z } from 'zod';
import { type InferSchema } from 'xmcp';
import { OkxApiClient } from '../services/okxApiClient';

const okxApiClient = new OkxApiClient();

export const schema = {
  instId: z.string().optional().describe('Specific futures contract ID to filter positions (e.g., BTC-USD-250328)'),
  posId: z.string().optional().describe('Position ID to query specific position'),
};

export const metadata = {
  name: 'get_futures_positions',
  description: 
    'Retrieve current futures positions on OKX. Returns detailed information including position size, entry price, ' +
    'unrealized PnL, leverage, liquidation price, margin usage, and Greeks (for options). ' +
    'Filter by specific instrument or position ID, or get all futures positions. ' +
    'Shows both long and short positions in hedge mode, or net position in one-way mode.',
  annotations: {
    title: 'Get Futures Positions',
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
  },
};

export default async function get_futures_positions({
  instId,
  posId,
}: InferSchema<typeof schema>) {
  try {
    const positions = await okxApiClient.getFuturesPositions({
      instType: 'FUTURES',
      instId,
      posId,
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: true,
              count: positions.length,
              positions,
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
