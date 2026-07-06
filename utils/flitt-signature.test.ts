import assert from 'node:assert/strict';
import { test } from 'node:test';

// Relative import (with .ts extension) so the file runs under
// `node --experimental-strip-types --test` without tsconfig path resolution.
import { buildSignatureString, generateSignature, verifySignature } from './flitt-signature.ts';

// Reference example from docs.flitt.com. Secret key: "test".
const REFERENCE_PARAMS = {
  order_id: 'TestOrder2',
  merchant_id: 1549901,
  order_desc: 'Test payment',
  amount: 1000,
  currency: 'GEL',
  response_url: 'http://myshop/callback/',
};
const REFERENCE_SECRET = 'test';
const REFERENCE_STRING =
  'test|1000|GEL|1549901|Test payment|TestOrder2|http://myshop/callback/';
const REFERENCE_SIGNATURE = 'cd0edb710cbbdb6c2a4d965cdb91fdfabc343215';

test('buildSignatureString sorts by key and prepends the secret', () => {
  assert.equal(buildSignatureString(REFERENCE_PARAMS, REFERENCE_SECRET), REFERENCE_STRING);
});

test('generateSignature matches the documented reference SHA1', () => {
  assert.equal(generateSignature(REFERENCE_PARAMS, REFERENCE_SECRET), REFERENCE_SIGNATURE);
});

test('empty values are skipped but 0 is kept', () => {
  const withEmpties = {
    a: '',
    b: undefined,
    c: null,
    zero: 0,
    val: 'x',
  };
  // Sorted keys: a(''), b(undef), c(null), val('x'), zero(0) -> only val, zero remain.
  assert.equal(buildSignatureString(withEmpties, 's'), 's|x|0');
});

test('signature field is excluded from the signed string', () => {
  const params = { ...REFERENCE_PARAMS, signature: 'should-be-ignored' };
  assert.equal(generateSignature(params, REFERENCE_SECRET), REFERENCE_SIGNATURE);
});

test('verifySignature accepts a valid signature and rejects a tampered one', () => {
  const valid = { ...REFERENCE_PARAMS, signature: REFERENCE_SIGNATURE };
  assert.equal(verifySignature(valid, REFERENCE_SECRET), true);

  const tampered = { ...REFERENCE_PARAMS, amount: 9999, signature: REFERENCE_SIGNATURE };
  assert.equal(verifySignature(tampered, REFERENCE_SECRET), false);

  const missing = { ...REFERENCE_PARAMS };
  assert.equal(verifySignature(missing, REFERENCE_SECRET), false);
});
