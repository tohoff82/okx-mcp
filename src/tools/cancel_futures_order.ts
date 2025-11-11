import { z } from 'zod';
import { type InferSchema } from 'xmcp';
import { OkxApiClient } from '../services/okxApiClient';

const okxApiClient = new OkxApiClient();

export const schema = {
  instId: z.string().describe('Futures contract ID (e.g., BTC-USD-250328, ETH-USDT-SWAP)'),
  ordId: z.string().optional().describe('Order ID from OKX (use this OR clOrdId)'),
  clOrdId: z.string().optional().describe('Client-supplied order ID (use this OR ordId)'),
};

export const metadata = {
  name: 'cancel_futures_order',
  description: 
    'Cancel a pending futures order on OKX. You must provide either the OKX order ID (ordId) or the client order ID (clOrdId). ' +
    'Only pending orders can be cancelled. Filled or already cancelled orders will return an error.',
  annotations: {
    title: 'Cancel Futures Order',
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: true,
  },
};

export default async function cancel_futures_order({
  instId,
  ordId,
  clOrdId,
}: InferSchema<typeof schema>) {
  try {
    // Validate that at least one ID is provided
    if (!ordId && !clOrdId) {
      throw new Error('Either ordId or clOrdId must be provided');
    }

    const result = await okxApiClient.cancelFuturesOrder({
      instId,
      ordId,
      clOrdId,
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: true,
              cancellation: result,
              message: `Futures order cancelled successfully for ${instId}`,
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
