import {
  isPaymentRecordStatus,
  type ApiPayment,
  type PaymentRecord,
} from "./admin-types";

const FALLBACK_DATE = new Date(0).toISOString();

/**
 * Normalizes a backend payment transaction.
 * Returns null for malformed rows (missing ids, invalid amount or unknown
 * status) so the admin table never renders broken entries.
 */
export function toPaymentRecord(api: ApiPayment): PaymentRecord | null {
  const amount = Number(api.amount);
  const transactionId = api.transactionId?.trim();

  if (
    !api._id ||
    !transactionId ||
    !Number.isFinite(amount) ||
    amount < 0 ||
    !isPaymentRecordStatus(api.status)
  ) {
    return null;
  }

  return {
    id: api._id,
    orderId: api.orderId ?? "",
    buyerId: api.buyerId ?? "",
    buyerName: api.buyerName?.trim() || undefined,
    buyerEmail: api.buyerEmail?.trim() || undefined,
    listingId: api.listingId?.trim() || undefined,
    listingTitle: api.listingTitle?.trim() || undefined,
    sellerName: api.sellerName?.trim() || undefined,
    sellerEmail: api.sellerEmail?.trim() || undefined,
    amount,
    transactionId,
    bankTransactionId: api.bankTransactionId?.trim() || undefined,
    paymentMethod: api.paymentMethod?.trim() || undefined,
    status: api.status,
    returnTo: api.returnTo?.trim() || undefined,
    failureReason: api.failureReason?.trim() || undefined,
    paidAt: api.paidAt ?? undefined,
    createdAt: api.createdAt ?? FALLBACK_DATE,
    updatedAt: api.updatedAt,
    orderStatus: api.orderStatus ?? undefined,
    orderPaymentStatus: api.orderPaymentStatus ?? undefined,
  };
}

/** Returns a copy sorted newest first. */
export function sortPaymentRecords(records: PaymentRecord[]): PaymentRecord[] {
  return [...records].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
  );
}

export type PaymentSummary = {
  total: number;
  completed: number;
  completedAmount: number;
  pending: number;
  pendingAmount: number;
  failed: number;
  cancelled: number;
};

/** Aggregates the admin payment summary badges. */
export function summarizePayments(records: PaymentRecord[]): PaymentSummary {
  return records.reduce<PaymentSummary>(
    (summary, record) => {
      summary.total += 1;

      if (record.status === "completed") {
        summary.completed += 1;
        summary.completedAmount += record.amount;
      } else if (record.status === "pending") {
        summary.pending += 1;
        summary.pendingAmount += record.amount;
      } else if (record.status === "failed") {
        summary.failed += 1;
      } else if (record.status === "cancelled") {
        summary.cancelled += 1;
      }

      return summary;
    },
    {
      total: 0,
      completed: 0,
      completedAmount: 0,
      pending: 0,
      pendingAmount: 0,
      failed: 0,
      cancelled: 0,
    }
  );
}
