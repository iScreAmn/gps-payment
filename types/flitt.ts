/**
 * Type definitions for the Flitt (TBC Bank) payment integration.
 *
 * Types are declared as `type` aliases (not interfaces) so they stay assignable
 * to `Record<string, unknown>`, which the signature helpers rely on.
 */

/** Currencies supported by Flitt that this integration exposes. */
export type FlittCurrency = 'GEL' | 'AMD' | 'AZN' | 'KZT' | 'MDL' | 'UZS' | 'USD' | 'EUR';

/** Checkout page language. */
export type FlittLang = 'en' | 'ka' | 'ru' | 'uk' | 'az' | 'hy';

/** Final and intermediate order statuses reported by Flitt. */
export type OrderStatus =
  | 'created'
  | 'processing'
  | 'approved'
  | 'declined'
  | 'expired'
  | 'reversed';

/** Response status flag returned inside Flitt API/callback payloads. */
export type FlittResponseStatus = 'success' | 'failure';

/**
 * Order parameters sent to Flitt, excluding the computed `signature`.
 * All values are primitives so the object can be signed directly.
 * `amount` is an integer in the currency's minor units (1000 = 10.00).
 */
export type FlittOrderRequestBase = {
  order_id: string;
  merchant_id: number;
  order_desc: string;
  amount: number;
  currency: FlittCurrency;
  version?: string;
  response_url?: string;
  server_callback_url?: string;
  cancel_url?: string;
  lang?: FlittLang;
  lifetime?: number;
  merchant_data?: string;
  preauth?: 'Y' | 'N';
  delayed?: 'Y' | 'N';
  reservation_data?: string;
};

/** Full order parameters including the SHA1 signature. */
export type FlittOrderRequestParams = FlittOrderRequestBase & {
  signature: string;
};

/** Request body for `POST /api/checkout/url`. */
export type FlittCreateOrderRequest = {
  request: FlittOrderRequestParams;
};

/** Response body for `POST /api/checkout/url`. */
export type FlittCreateOrderResponse = {
  response: {
    response_status: FlittResponseStatus;
    checkout_url?: string;
    payment_id?: number | string;
    error_code?: number;
    error_message?: string;
    request_id?: string;
  };
};

/**
 * Host-to-host callback payload (server_callback_url).
 * Flitt sends values as strings; extra fields may be present, hence the
 * index signature (also required for signature verification over all fields).
 */
export type FlittCallbackPayload = {
  order_id: string;
  order_status: OrderStatus;
  response_status?: FlittResponseStatus;
  amount?: string;
  currency?: FlittCurrency;
  payment_id?: string;
  masked_card?: string;
  card_type?: string;
  approval_code?: string;
  merchant_data?: string;
  signature: string;
  response_signature_string?: string;
  [key: string]: string | undefined;
};
