import { z } from 'zod';
import { type InferSchema } from 'xmcp';
import { OkxApiClient } from '../services/okxApiClient';

const okxApiClient = new OkxApiClient();

export const schema = {
  ordId: z.string().optional().describe('Order ID returned by OKX'),
  clOrdId: z.string().optional().describe('Client-supplied order ID'),
  instId: z.string().describe('Trading pair symbol (e.g., BTC-USDT, ETH-USDT)'),
};

export const metadata = {
  name: 'cancel_spot_order',
  description:
    'Cancel an open spot order on OKX. You must provide either ordId (OKX order ID) or clOrdId (client order ID). ' +
    'The instId (trading pair) is required to specify which market the order is on.',
  annotations: {
    title: 'Cancel Spot Order',
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: true,
  },
};

export default async function cancel_spot_order({
  ordId,
  clOrdId,
  instId,
}: InferSchema<typeof schema>) {
  try {
    // Validate that at least one ID is provided
    if (!ordId && !clOrdId) {
      throw new Error('Either ordId or clOrdId must be provided');
    }

    const result = await okxApiClient.cancelSpotOrder({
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
              result,
              message: `Order cancelled successfully for ${instId}`,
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
