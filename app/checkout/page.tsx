import type { Metadata } from 'next';

import { PaymentButton } from '@/features/payment/PaymentButton';

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Pay securely via Flitt.',
};

export default function CheckoutPage() {
  return (
    <main className="page">
      <h1>Checkout</h1>
      <p>Complete your payment through the Flitt secure checkout.</p>
      <PaymentButton />
    </main>
  );
}
