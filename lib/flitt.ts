import { FLITT_API_BASE_URL } from '@/constants/flitt';

/**
 * Server-only Flitt client configuration.
 *
 * Secrets are read from the environment and never exposed to the client.
 * The config is validated lazily and cached, so a missing variable fails
 * loudly at request time (not during the build) with a clear message.
 */

export type FlittConfig = {
  readonly merchantId: number;
  readonly secretKey: string;
  readonly baseUrl: string;
};

let cachedConfig: FlittConfig | null = null;

function readConfig(): FlittConfig {
  const merchantIdRaw = process.env.FLITT_MERCHANT_ID;
  const secretKey = process.env.FLITT_SECRET_KEY;

  if (!merchantIdRaw) {
    throw new Error('Flitt config error: FLITT_MERCHANT_ID is not set.');
  }
  if (!secretKey) {
    throw new Error('Flitt config error: FLITT_SECRET_KEY is not set.');
  }

  const merchantId = Number.parseInt(merchantIdRaw, 10);
  if (!Number.isInteger(merchantId) || merchantId <= 0) {
    throw new Error('Flitt config error: FLITT_MERCHANT_ID must be a positive integer.');
  }

  return { merchantId, secretKey, baseUrl: FLITT_API_BASE_URL };
}

/** Return the cached Flitt configuration, validating the environment once. */
export function getFlittConfig(): FlittConfig {
  cachedConfig ??= readConfig();
  return cachedConfig;
}
