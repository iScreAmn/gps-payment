import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * Flitt SHA1 signature helpers.
 *
 * The signing algorithm (see docs.flitt.com) is:
 *   1. Take every request parameter except `signature`.
 *   2. Drop empty values (empty string / null / undefined) — no separator is
 *      emitted for them. Note: a `0` value is NOT empty and IS included.
 *   3. Sort the remaining keys alphabetically (ksort).
 *   4. Keep only the values, in that key order.
 *   5. Prepend the merchant's secret key.
 *   6. Join everything with the `|` character.
 *   7. `sha1(...)` and lowercase the hex digest.
 *
 * The same routine verifies callback/response signatures, additionally
 * excluding the `response_signature_string` field.
 */

/** Fields never included in the signed string. */
const EXCLUDED_KEYS = new Set(['signature', 'response_signature_string']);

/** A signable value is either present as a primitive or absent. */
type Signable = Record<string, unknown>;

/**
 * Build the `|`-joined string that is fed into SHA1.
 * @param params Request or callback fields (the `signature` field is ignored).
 * @param secret Merchant payment secret key, prepended to the string.
 */
export function buildSignatureString(params: Signable, secret: string): string {
  const values = Object.keys(params)
    .filter((key) => !EXCLUDED_KEYS.has(key))
    .sort()
    .map((key) => params[key])
    .filter((value) => value !== undefined && value !== null && value !== '')
    .map((value) => String(value));

  return [secret, ...values].join('|');
}

/**
 * Compute the lowercase SHA1 signature for a set of Flitt parameters.
 * @param params Request or callback fields (excluding `signature`).
 * @param secret Merchant payment secret key.
 */
export function generateSignature(params: Signable, secret: string): string {
  return createHash('sha1')
    .update(buildSignatureString(params, secret), 'utf8')
    .digest('hex');
}

/**
 * Constant-time comparison of two hex strings of equal length.
 * Returns `false` on length mismatch instead of throwing.
 */
function safeEqualHex(a: string, b: string): boolean {
  const bufferA = Buffer.from(a, 'utf8');
  const bufferB = Buffer.from(b, 'utf8');
  if (bufferA.length !== bufferB.length) {
    return false;
  }
  return timingSafeEqual(bufferA, bufferB);
}

/**
 * Verify the `signature` field of a Flitt callback/response payload.
 * @param payload Raw payload; must contain a `signature` field.
 * @param secret Merchant payment secret key.
 */
export function verifySignature(payload: Signable, secret: string): boolean {
  const provided = payload['signature'];
  if (typeof provided !== 'string' || provided.length === 0) {
    return false;
  }
  const expected = generateSignature(payload, secret);
  return safeEqualHex(expected, provided.toLowerCase());
}
