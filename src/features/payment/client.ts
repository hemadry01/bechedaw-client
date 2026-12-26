type PaymentPayload = {
  message?: string;
  data?: {
    gatewayUrl?: string;
  };
};

const NETWORK_ERROR = "Unable to reach the payment service. Please try again.";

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
