import type { Metadata } from 'next';
import Link from 'next/link';

import { orderStore } from '@/services/order-store';
import type { OrderStatus } from '@/types/flitt';

export const metadata: Metadata = {
  title: 'Payment result',
  robots: { index: false, follow: false },
};

/**
 * Landing page for the Flitt `response_url`. The buyer is redirected here after
 * checkout. The authoritative status is set by the host-to-host callback, so we
 * look the order up by `order_id`; if the callback has not arrived yet we show a
 * pending state.
 */

const STATUS_TEXT: Record<OrderStatus, { title: string; note: string }> = {
  approved: { title: 'Payment successful', note: 'Your payment has been approved.' },
  declined: { title: 'Payment declined', note: 'The payment was declined. Please try again.' },
  expired: { title: 'Payment expired', note: 'The payment session expired.' },
  reversed: { title: 'Payment reversed', note: 'The payment was reversed.' },
  processing: { title: 'Payment processing', note: 'Your payment is being processed.' },
  created: { title: 'Awaiting confirmation', note: 'We are waiting for the payment result.' },
};

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PaymentResultPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const orderId = firstValue(params['order_id']);

  const order = orderId ? await orderStore.get(orderId) : null;
  const status: OrderStatus = order?.status ?? 'processing';
  const { title, note } = STATUS_TEXT[status];

  return (
    <main className="page">
      <h1>{title}</h1>
      <p>{note}</p>
      {orderId ? (
        <p className="muted">
          Order: <code>{orderId}</code>
        </p>
      ) : null}
      <p>
        <Link href="/checkout">Back to checkout</Link>
      </p>
    </main>
  );
}
