import { getFlittConfig } from '@/lib/flitt';
import { orderStore } from '@/services/order-store';
import type { OrderStatus } from '@/types/flitt';
import { verifySignature } from '@/utils/flitt-signature';

/**
 * POST /api/payment/callback  (Flitt server_callback_url)
 *
 * Host-to-host callback. Flitt treats only an HTTP 200 as delivered and retries
 * otherwise (after 2, 60, 300, 600, 3600, 86400s). We ALWAYS verify the
 * signature before trusting any field, and update the order idempotently — the
 * same order_id may be delivered more than once.
 *
 * Note: the callback is authenticated by signature, not by source IP, since the
 * app may run behind serverless/edge infrastructure.
 */

const FINAL_STATUSES: ReadonlySet<OrderStatus> = new Set([
  'created',
  'processing',
  'approved',
  'declined',
  'expired',
  'reversed',
]);

function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && FINAL_STATUSES.has(value as OrderStatus);
}

/** Parse the callback body as JSON, falling back to form-encoded. */
async function parsePayload(request: Request): Promise<Record<string, unknown> | null> {
  const raw = await request.text();
  if (raw.length === 0) {
    return null;
  }
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    const form = new URLSearchParams(raw);
    if ([...form.keys()].length === 0) {
      return null;
    }
    return Object.fromEntries(form.entries());
  }
}

export async function POST(request: Request): Promise<Response> {
  const payload = await parsePayload(request);
  if (!payload) {
    return new Response('Bad Request', { status: 400 });
  }

  const config = getFlittConfig();
  if (!verifySignature(payload, config.secretKey)) {
    return new Response('Invalid signature', { status: 400 });
  }

  const orderId = payload['order_id'];
  const status = payload['order_status'];
  if (typeof orderId !== 'string' || !isOrderStatus(status)) {
    return new Response('Invalid payload', { status: 400 });
  }

  const paymentId = payload['payment_id'];
  await orderStore.updateStatus(
    orderId,
    status,
    typeof paymentId === 'string' ? paymentId : undefined,
  );

  // Acknowledge so Flitt stops retrying.
  return new Response('OK', { status: 200 });
}
