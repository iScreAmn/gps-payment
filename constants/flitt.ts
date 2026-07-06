/**
 * Static configuration for the Flitt (TBC Bank) payment gateway.
 * Non-secret values only — credentials live in environment variables.
 */

/** Base URL of the Flitt REST API. */
export const FLITT_API_BASE_URL = 'https://pay.flitt.com/api';

/** Flitt API endpoints (relative to {@link FLITT_API_BASE_URL}). */
export const FLITT_ENDPOINTS = {
  /** JSON request that returns a hosted checkout URL to redirect to. */
  checkoutUrl: '/checkout/url',
  /** Form POST that responds with a 302 to the checkout page. */
  checkoutRedirect: '/checkout/redirect',
  /** Order status lookup by order_id. */
  status: '/status/order_id',
} as const;

/** Default request values applied when the caller omits them. */
export const FLITT_DEFAULTS = {
  version: '1.0.1',
  lang: 'en',
  /** Order lifetime in seconds. */
  lifetime: 36000,
} as const;

/** Source IP addresses Flitt uses for host-to-host callbacks (informational). */
export const FLITT_CALLBACK_IPS = ['54.154.216.60', '3.75.125.89'] as const;

/**
 * Currencies accepted by this integration, for runtime request validation.
 * Keep in sync with the `FlittCurrency` union in `types/flitt.ts`.
 */
export const FLITT_SUPPORTED_CURRENCIES = [
  'GEL',
  'AMD',
  'AZN',
  'KZT',
  'MDL',
  'UZS',
  'USD',
  'EUR',
] as const;
