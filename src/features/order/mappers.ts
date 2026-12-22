import { toPaymentStatus } from "@/features/payment/types";
import { isOrderStatus, type ApiOrder, type Order } from "./types";

const FALLBACK_DATE = new Date(0).toISOString();

/**
 * Normalizes a backend order.
 * Returns null for malformed rows (missing ids, invalid quantity/price or an
 * unknown status) so the admin table never renders broken entries.
 */
export function toOrder(api: ApiOrder): Order | null {
  const quantity = Number(api.quantity);
  const totalPrice = Number(api.totalPrice);

  if (
    !api._id ||
    !api.listingId ||
    !Number.isFinite(quantity) ||
    quantity < 1 ||
    !Number.isFinite(totalPrice) ||
    totalPrice < 0 ||
    !isOrderStatus(api.status)
  ) {
    return null;
  }

  return {
    id: api._id,
    listingId: api.listingId,
    listingTitle: api.listingTitle?.trim() || undefined,
    buyerId: api.buyerId ?? "",
    buyerName: api.buyerName?.trim() || undefined,
    buyerEmail: api.buyerEmail?.trim() || undefined,
    sellerId: api.sellerId ?? "",
    sellerName: api.sellerName?.trim() || undefined,
    sellerEmail: api.sellerEmail?.trim() || undefined,
    quantity,
    totalPrice,
    status: api.status,
    paymentStatus: toPaymentStatus(api.paymentStatus),
    paymentMethod: api.paymentMethod?.trim() || undefined,
    transactionId: api.transactionId?.trim() || undefined,
    paidAt: api.paidAt ?? undefined,
    createdAt: api.createdAt ?? FALLBACK_DATE,
    updatedAt: api.updatedAt,
  };
}

/** Returns a copy sorted newest first. */
export function sortOrders(orders: Order[]): Order[] {
  return [...orders].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
  );
}

export type OrderSummary = {
  total: number;
  /** Sum of every non-cancelled order. */
  revenue: number;
  pending: number;
  delivered: number;
  cancelled: number;
};

/** Aggregates the admin summary badges. */
export function summarizeOrders(orders: Order[]): OrderSummary {
  return orders.reduce<OrderSummary>(
    (summary, order) => {
      summary.total += 1;

      if (order.status === "cancelled") {
        summary.cancelled += 1;
      } else {
        summary.revenue += order.totalPrice;
      }

      if (order.status === "pending") summary.pending += 1;
      if (order.status === "delivered") summary.delivered += 1;

      return summary;
    },
    { total: 0, revenue: 0, pending: 0, delivered: 0, cancelled: 0 }
  );
}
