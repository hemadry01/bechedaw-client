import { sortPaymentRecords, toPaymentRecord } from "./admin-mappers";
import type { ApiPayment, PaymentRecord } from "./admin-types";

type PaymentsPayload = {
  message?: string;
  data?: ApiPayment | ApiPayment[];
};

const NETWORK_ERROR = "Unable to reach the payment service. Please try again.";

/** Admin: loads every payment transaction through the app's payments route. */
export async function fetchAllPayments(): Promise<{
  payments: PaymentRecord[];
  error?: string;
}> {
  try {
    const response = await fetch("/api/payments/all", {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const payload = (await response.json().catch(() => null)) as
      | PaymentsPayload
      | null;

    if (!response.ok) {
      return {
        payments: [],
        error: payload?.message ?? "Payments could not be loaded.",
      };
    }

    const items = Array.isArray(payload?.data)
      ? payload.data
      : payload?.data
        ? [payload.data]
        : [];

    return {
      payments: sortPaymentRecords(
        items
          .map(toPaymentRecord)
          .filter((payment): payment is PaymentRecord => payment !== null)
      ),
    };
  } catch {
    return { payments: [], error: NETWORK_ERROR };
  }
}
