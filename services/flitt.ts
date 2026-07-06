import { FLITT_DEFAULTS, FLITT_ENDPOINTS } from '@/constants/flitt';
import { getFlittConfig } from '@/lib/flitt';
import type {
  FlittCreateOrderRequest,
  FlittCreateOrderResponse,
  FlittCurrency,
  FlittLang,
  FlittOrderRequestBase,
  OrderStatus,
} from '@/types/flitt';
import { generateSignature } from '@/utils/flitt-signature';

/**
 * Server-side access to the Flitt (TBC Bank) checkout API.
 * Must only be imported from server code (route handlers / Server Components):
 * it reads the merchant secret and computes signatures on the server.
 */

/** Error thrown when Flitt returns a `failure` response. */
export class FlittApiError extends Error {
  constructor(
    message: string,
    readonly errorCode?: number,
    readonly requestId?: string,
  ) {
    super(message);
    this.name = 'FlittApiError';
  }
}

/** Input for {@link createRedirectOrder}. `amount` is in minor units (1000 = 10.00). */
export type CreateRedirectOrderInput = {
  orderId: string;
  /** Integer amount in the currency's minor units (e.g. 1000 = 10.00 GEL). */
  amount: number;
  currency: FlittCurrency;
  description: string;
  responseUrl?: string;
  serverCallbackUrl?: string;
  cancelUrl?: string;
  lang?: FlittLang;
  lifetime?: number;
  merchantData?: string;
};

export type CreateRedirectOrderResult = {
  checkoutUrl: string;
  paymentId: string;
};

/**
 * Create an order and obtain a hosted checkout URL to redirect the buyer to.
 * Signs the request on the server and POSTs to `/api/checkout/url`.
 * @throws {FlittApiError} when Flitt reports a failure.
 */
export async function createRedirectOrder(
  input: CreateRedirectOrderInput,
): Promise<CreateRedirectOrderResult> {
  const config = getFlittConfig();

  const params: FlittOrderRequestBase = {
    order_id: input.orderId,
    merchant_id: config.merchantId,
    order_desc: input.description,
    amount: input.amount,
    currency: input.currency,
    version: FLITT_DEFAULTS.version,
    response_url: input.responseUrl,
    server_callback_url: input.serverCallbackUrl,
    cancel_url: input.cancelUrl,
    lang: input.lang ?? FLITT_DEFAULTS.lang,
    lifetime: input.lifetime ?? FLITT_DEFAULTS.lifetime,
    merchant_data: input.merchantData,
  };

  const signature = generateSignature(params, config.secretKey);
  const body: FlittCreateOrderRequest = { request: { ...params, signature } };

  const response = await fetch(`${config.baseUrl}${FLITT_ENDPOINTS.checkoutUrl}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new FlittApiError(`Flitt request failed with HTTP ${response.status}.`);
  }

  const data = (await response.json()) as FlittCreateOrderResponse;
  const result = data.response;

  if (result.response_status !== 'success' || !result.checkout_url) {
    throw new FlittApiError(
      result.error_message ?? 'Flitt returned a failure response.',
      result.error_code,
      result.request_id,
    );
  }

  return {
    checkoutUrl: result.checkout_url,
    paymentId: result.payment_id === undefined ? '' : String(result.payment_id),
  };
}

/** Shape of the order status lookup response. */
export type OrderStatusResult = {
  orderStatus: OrderStatus;
  amount?: string;
  currency?: FlittCurrency;
  paymentId?: string;
};

/**
 * Look up the current status of an order via `/api/status/order_id`.
 * @throws {FlittApiError} when Flitt reports a failure.
 */
export async function getOrderStatus(orderId: string): Promise<OrderStatusResult> {
  const config = getFlittConfig();

  const params = {
    order_id: orderId,
    merchant_id: config.merchantId,
  };
  const signature = generateSignature(params, config.secretKey);

  const response = await fetch(`${config.baseUrl}${FLITT_ENDPOINTS.status}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request: { ...params, signature } }),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new FlittApiError(`Flitt status request failed with HTTP ${response.status}.`);
  }

  const data = (await response.json()) as {
    response: {
      response_status?: string;
      order_status?: OrderStatus;
      amount?: string;
      currency?: FlittCurrency;
      payment_id?: string | number;
      error_message?: string;
      error_code?: number;
    };
  };
  const result = data.response;

  if (result.response_status === 'failure' || !result.order_status) {
    throw new FlittApiError(
      result.error_message ?? 'Flitt returned a failure response.',
      result.error_code,
    );
  }

  return {
    orderStatus: result.order_status,
    amount: result.amount,
    currency: result.currency,
    paymentId: result.payment_id === undefined ? undefined : String(result.payment_id),
  };
}
