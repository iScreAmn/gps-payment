import { randomUUID } from 'node:crypto';

import { FLITT_SUPPORTED_CURRENCIES } from '@/constants/flitt';
import { createRedirectOrder, FlittApiError } from '@/services/flitt';
import { orderStore } from '@/services/order-store';
import type { FlittCurrency } from '@/types/flitt';

/**
 * POST /api/payment/create
 *
 * Body: `{ amount: number (minor units, e.g. 1000 = 10.00), currency, description }`.
 * Creates a signed Flitt order and returns `{ checkoutUrl }` for the browser
 * to redirect to. Runs on the server so the secret key never reaches the client.
 */

type CreatePaymentBody = {
  amount?: unknown;
  currency?: unknown;
  description?: unknown;
};

function isSupportedCurrency(value: unknown): value is FlittCurrency {
  return (
    typeof value === 'string' &&
    (FLITT_SUPPORTED_CURRENCIES as readonly string[]).includes(value)
  );
}

function badRequest(message: string): Response {
  return Response.json({ error: message }, { status: 400 });
}

export async function POST(request: Request): Promise<Response> {
  let body: CreatePaymentBody;
  try {
    body = (await request.json()) as CreatePaymentBody;
  } catch {
    return badRequest('Invalid JSON body.');
  }

  const { amount, currency, description } = body;

  if (typeof amount !== 'number' || !Number.isInteger(amount) || amount <= 0) {
    return badRequest('`amount` must be a positive integer in minor units.');
  }
  if (!isSupportedCurrency(currency)) {
    return badRequest('`currency` is missing or unsupported.');
  }
  if (typeof description !== 'string' || description.trim().length === 0) {
    return badRequest('`description` is required.');
  }

  const orderId = `order-${Date.now()}-${randomUUID()}`;
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? new URL(request.url).origin;

  await orderStore.save({
    orderId,
    amount,
    currency,
    status: 'created',
    updatedAt: Date.now(),
  });

  try {
    const { checkoutUrl } = await createRedirectOrder({
      orderId,
      amount,
      currency,
      description: description.trim(),
      responseUrl: `${baseUrl}/payment/result?order_id=${encodeURIComponent(orderId)}`,
      serverCallbackUrl: `${baseUrl}/api/payment/callback`,
    });

    return Response.json({ checkoutUrl, orderId });
  } catch (error) {
    if (error instanceof FlittApiError) {
      return Response.json(
        { error: error.message, code: error.errorCode },
        { status: 502 },
      );
    }
    console.error('[payment/create] unexpected error:', error);
    return Response.json({ error: 'Failed to create payment.' }, { status: 500 });
  }
}
