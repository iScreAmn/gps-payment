'use client';

import { useState } from 'react';

import type { FlittCurrency } from '@/types/flitt';

/**
 * Payment form + button. Collects amount/currency/description, requests a
 * checkout URL from `/api/payment/create`, then redirects the browser to the
 * Flitt hosted checkout page. No secrets are handled here.
 */

const CURRENCIES: readonly FlittCurrency[] = ['GEL', 'AMD', 'AZN', 'KZT', 'MDL', 'UZS'];

/** Convert a major-unit display value (e.g. "10.00") to integer minor units. */
function toMinorUnits(major: string): number {
  return Math.round(Number.parseFloat(major) * 100);
}

export function PaymentButton() {
  const [amount, setAmount] = useState('10.00');
  const [currency, setCurrency] = useState<FlittCurrency>('GEL');
  const [description, setDescription] = useState('Test payment');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const minorAmount = toMinorUnits(amount);
    if (!Number.isInteger(minorAmount) || minorAmount <= 0) {
      setError('Enter a valid amount.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/payment/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: minorAmount, currency, description }),
      });

      const data = (await response.json()) as { checkoutUrl?: string; error?: string };
      if (!response.ok || !data.checkoutUrl) {
        setError(data.error ?? 'Could not start the payment.');
        return;
      }

      // Redirect to the Flitt hosted checkout page.
      window.location.href = data.checkoutUrl;
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="payment-form" onSubmit={handleSubmit}>
      <label className="payment-form__field">
        <span>Amount</span>
        <input
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          required
        />
      </label>

      <label className="payment-form__field">
        <span>Currency</span>
        <select
          value={currency}
          onChange={(event) => setCurrency(event.target.value as FlittCurrency)}
        >
          {CURRENCIES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </label>

      <label className="payment-form__field">
        <span>Description</span>
        <input
          type="text"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={1024}
          required
        />
      </label>

      {error ? <p className="payment-form__error">{error}</p> : null}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Redirecting…' : 'Pay'}
      </button>
    </form>
  );
}
