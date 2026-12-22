type PaymentPayload = {
  message?: string;
  data?: {
    gatewayUrl?: string;
  };
};

const NETWORK_ERROR = "Unable to reach the payment service. Please try again.";

/**
 * Starts a hosted SSLCommerz checkout for an order.
 * The order id is verified against the session by the app's payment route.
 * `returnTo` is where the gateway sends the buyer back afterwards.
 */
export async function startSslcommerzPayment(
  orderId: string,
  options?: { returnTo?: string }
): Promise<{ gatewayUrl?: string; error?: string }> {
  try {
    const response = await fetch("/api/payments/sslcommerz/init", {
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
