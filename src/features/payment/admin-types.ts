/** Every status a backend payment transaction can have. */
export const PAYMENT_RECORD_STATUSES = [
  "pending",
  "completed",
  "failed",
  "cancelled",
] as const;

export type PaymentRecordStatus = (typeof PAYMENT_RECORD_STATUSES)[number];

export const PAYMENT_RECORD_STATUS_LABELS: Record<
  PaymentRecordStatus,
  string
> = {
  pending: "Pending",
  completed: "Completed",
  failed: "Failed",
  cancelled: "Cancelled",
};

export function isPaymentRecordStatus(
  value: unknown
): value is PaymentRecordStatus {
  return (
    typeof value === "string" &&
    (PAYMENT_RECORD_STATUSES as readonly string[]).includes(value)
  );
}

/** Shape returned by the backend payment API and the app's payments route. */
export type ApiPayment = {
  _id: string;
  orderId?: string;
  buyerId?: string;
  amount?: number;
  transactionId?: string;
  bankTransactionId?: string;
  paymentMethod?: string;
  status?: string;
  returnTo?: string;
  failureReason?: string;
  paidAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  buyerName?: string | null;
  buyerEmail?: string | null;
  listingId?: string | null;
  listingTitle?: string | null;
  sellerName?: string | null;
  sellerEmail?: string | null;
  orderStatus?: string | null;
  orderPaymentStatus?: string | null;
  orderTotalPrice?: number | null;
};

/** A payment transaction normalized for the admin payments UI. */
export type PaymentRecord = {
  id: string;
  orderId: string;
  buyerId: string;
  buyerName?: string;
  buyerEmail?: string;
  listingId?: string;
  listingTitle?: string;
  sellerName?: string;
  sellerEmail?: string;
  amount: number;
  transactionId: string;
  bankTransactionId?: string;
  paymentMethod?: string;
  status: PaymentRecordStatus;
  returnTo?: string;
  failureReason?: string;
  /** ISO timestamp of the confirmed payment. */
  paidAt?: string;
  /** ISO timestamp. */
  createdAt: string;
  /** ISO timestamp. */
  updatedAt?: string;
  orderStatus?: string;
  orderPaymentStatus?: string;
};
