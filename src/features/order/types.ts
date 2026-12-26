import type { PaymentStatus } from "@/features/payment/types";

/** Upper bound for the quantity a buyer can choose on an order. */
export const MAX_ORDER_QUANTITY = 10;

/** Every status the backend order API accepts. */
export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === "string" &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

/**
 * Shape returned by the backend order API.
 * Ids are hex strings and dates are ISO timestamps once serialized.
 */
export type ApiOrder = {
  _id: string;
  listingId?: string;
  buyerId?: string;
  sellerId?: string;
  quantity?: number;
  totalPrice?: number;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  /** Listing and user details joined by the app's orders route. */
  listingTitle?: string | null;
  listingPrice?: number | null;
  buyerName?: string | null;
  buyerEmail?: string | null;
  sellerName?: string | null;
  sellerEmail?: string | null;
  /** Payment fields written by the app's SSLCommerz routes. */
  paymentStatus?: string | null;
  paymentMethod?: string | null;
  transactionId?: string | null;
  paidAt?: string | null;
};

/** An order normalized for the admin UI. */
export type Order = {
  id: string;
  listingId: string;
  listingTitle?: string;
  buyerId: string;
  buyerName?: string;
  buyerEmail?: string;
  sellerId: string;
  sellerName?: string;
  sellerEmail?: string;
  quantity: number;
  totalPrice: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  transactionId?: string;
  /** ISO timestamp of the confirmed payment. */
  paidAt?: string;
  /** ISO timestamp. */
  createdAt: string;
  /** ISO timestamp of the last status change. */
  updatedAt?: string;
};
