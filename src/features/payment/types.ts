/** Every payment state the customer UI can show for an order. */
export const PAYMENT_STATUSES = [
  "unpaid",
  "pending",
  "paid",
  "failed",
  "cancelled",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  pending: "Payment pending",
  paid: "Paid",
  failed: "Payment failed",
  cancelled: "Payment cancelled",
};

export function isPaymentStatus(value: unknown): value is PaymentStatus {
  return (
    typeof value === "string" &&
    (PAYMENT_STATUSES as readonly string[]).includes(value)
  );
}

/**
 * Normalizes the payment state stored on an order.
 * Orders created before payments existed have no value, so they read as unpaid.
 */
export function toPaymentStatus(value: unknown): PaymentStatus {
  return isPaymentStatus(value) ? value : "unpaid";
}

/** Payment states that still deserve a "Pay now" action. */
export function canPayOrder(status: PaymentStatus): boolean {
  return status === "unpaid" || status === "failed" || status === "pending";
}
