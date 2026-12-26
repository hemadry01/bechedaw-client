import { sortPaymentRecords, toPaymentRecord } from "./admin-mappers";
import type { ApiPayment, PaymentRecord } from "./admin-types";

type PaymentPayload = {
  message?: string;
  data?: {
    gatewayUrl?: string;
  };
};

type PaymentsPayload = {
  message?: string;
  data?: ApiPayment | ApiPayment[];
};

const NETWORK_ERROR = "Unable to reach the payment service. Please try again.";

async function fetchPayments(url: string): Promise<{
  payments: PaymentRecord[];
  error?: string;
}> {
  try {
    const response = await fetch(url, {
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

/** Seller: loads payments linked to the signed-in seller's orders. */
export async function fetchMyPayments(): Promise<{
  payments: PaymentRecord[];
  error?: string;
}> {
  return fetchPayments("/api/payments/my-payments");
}

/**
 * Starts a hosted checkout for an order through the app's payment route,
 * which forwards to the backend payment service.
 * The order id is verified against the session by the app's payment route.
 * `returnTo` is where the buyer should return afterwards.
 */
export async function startSslcommerzPayment(
  orderId: string,
  options?: { returnTo?: string }
): Promise<{ gatewayUrl?: string; error?: string }> {
  try {
    const response = await fetch("/api/payments/initiate", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ orderId, returnTo: options?.returnTo }),
    });
    const payload = (await response
      .json()
      .catch(() => null)) as PaymentPayload | null;

    if (!response.ok || !payload?.data?.gatewayUrl) {
      return {
        error: payload?.message ?? "Payment could not be started.",
      };
    }

    return { gatewayUrl: payload.data.gatewayUrl };
  } catch {
    return { error: NETWORK_ERROR };
  }
}
