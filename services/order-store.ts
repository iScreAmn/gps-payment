import type { FlittCurrency, OrderStatus } from '@/types/flitt';

/**
 * Persistence boundary for orders.
 *
 * The default {@link orderStore} is an in-memory stub for local development.
 * It is NOT durable — data is lost on restart and is per-instance on
 * serverless/edge. Replace it with a real database implementation of
 * {@link OrderStore} in production.
 */

export type StoredOrder = {
  orderId: string;
  amount: number;
  currency: FlittCurrency;
  status: OrderStatus;
  paymentId?: string;
  updatedAt: number;
};

export interface OrderStore {
  /** Create or overwrite an order record. */
  save(order: StoredOrder): Promise<void>;
  /** Look up an order by its id. */
  get(orderId: string): Promise<StoredOrder | null>;
  /**
   * Idempotently update the status of an existing order.
   * A no-op if the order is unknown (callbacks may arrive out of band).
   */
  updateStatus(orderId: string, status: OrderStatus, paymentId?: string): Promise<void>;
}

class InMemoryOrderStore implements OrderStore {
  private readonly orders = new Map<string, StoredOrder>();

  async save(order: StoredOrder): Promise<void> {
    this.orders.set(order.orderId, order);
  }

  async get(orderId: string): Promise<StoredOrder | null> {
    return this.orders.get(orderId) ?? null;
  }

  async updateStatus(orderId: string, status: OrderStatus, paymentId?: string): Promise<void> {
    const existing = this.orders.get(orderId);
    if (!existing) {
      return;
    }
    this.orders.set(orderId, {
      ...existing,
      status,
      paymentId: paymentId ?? existing.paymentId,
      updatedAt: Date.now(),
    });
  }
}

/** Shared in-memory order store instance (development stub). */
export const orderStore: OrderStore = new InMemoryOrderStore();
