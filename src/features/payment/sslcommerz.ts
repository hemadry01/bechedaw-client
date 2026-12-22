/**
 * Server-only helpers for SSLCommerz hosted checkout.
 * Credentials live in the environment; nothing here may be imported by
 * browser code.
 *
 * Docs: https://developer.sslcommerz.com/doc/v4/
 */
const SANDBOX_BASE_URL = "https://sandbox.sslcommerz.com";
const LIVE_BASE_URL = "https://securepay.sslcommerz.com";

export type SslcommerzConfig = {
  storeId: string;
  storePassword: string;
  baseUrl: string;
};

/** Reads the gateway credentials, or null while they are not configured. */
export function getSslcommerzConfig(): SslcommerzConfig | null {
  const storeId = process.env.SSLCOMMERZ_STORE_ID?.trim();
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD?.trim();

  if (!storeId || !storePassword) return null;

  // Anything but an explicit "false" stays on the sandbox, so a missing flag
  // can never accidentally charge real cards.
  const sandbox = process.env.SSLCOMMERZ_SANDBOX?.trim() !== "false";

  return {
    storeId,
    storePassword,
    baseUrl: sandbox ? SANDBOX_BASE_URL : LIVE_BASE_URL,
  };
}

export type PaymentSessionInput = {
  orderId: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  successUrl: string;
  failUrl: string;
  cancelUrl: string;
};

type SessionPayload = {
  status?: string;
  failedreason?: string;
  sessionkey?: string;
  GatewayPageURL?: string;
};

/**
 * Opens a hosted checkout session and returns the gateway URL the buyer is
 * redirected to.
 */
export async function createSslcommerzSession(
  input: PaymentSessionInput
): Promise<{ gatewayUrl?: string; sessionKey?: string; error?: string }> {
  const config = getSslcommerzConfig();

  if (!config) {
    return {
      error:
        "Online payment is not configured yet. Add the SSLCommerz credentials to the environment.",
    };
  }

  const body = new URLSearchParams({
    store_id: config.storeId,
    store_passwd: config.storePassword,
    total_amount: input.amount.toFixed(2),
    currency: "BDT",
    tran_id: input.orderId,
    success_url: input.successUrl,
    fail_url: input.failUrl,
    cancel_url: input.cancelUrl,
    cus_name: input.customerName.slice(0, 50) || "Customer",
    cus_email: input.customerEmail || "customer@example.com",
    // The gateway requires a phone and an address. The order model does not
    // carry them yet, so documented placeholder values are used until the
    // profile grows those fields.
    cus_phone: "01700000000",
    cus_add1: "N/A",
    cus_city: "Dhaka",
    cus_postcode: "1000",
    cus_country: "Bangladesh",
    shipping_method: "NO",
    product_name: "Bechedaw order",
    product_category: "Marketplace",
    product_profile: "general",
  });

  let response: Response;

  try {
    response = await fetch(`${config.baseUrl}/gwprocess/v4/api.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body,
      cache: "no-store",
    });
  } catch {
    return { error: "Could not reach the payment gateway. Please try again." };
  }

  const payload = (await response
    .json()
    .catch(() => null)) as SessionPayload | null;

  if (
    !response.ok ||
    payload?.status !== "SUCCESS" ||
    !payload.GatewayPageURL
  ) {
    return {
      error:
        payload?.failedreason ||
        "The payment gateway rejected the request. Please try again.",
    };
  }

  return { gatewayUrl: payload.GatewayPageURL, sessionKey: payload.sessionkey };
}

type ValidationPayload = {
  status?: string;
  tran_id?: string;
  amount?: string | number;
  card_type?: string;
  card_brand?: string;
};

export type PaymentValidation =
  | { valid: true; tranId?: string; amount?: number; method?: string }
  | { valid: false; error: string };

/**
 * Confirms a payment with the gateway after checkout.
 * `val_id` comes from the redirect back from SSLCommerz and must never be
 * trusted without this check.
 */
export async function validateSslcommerzPayment(
  valId: string
): Promise<PaymentValidation> {
  const config = getSslcommerzConfig();

  if (!config) {
    return { valid: false, error: "Online payment is not configured." };
  }

  const params = new URLSearchParams({
    val_id: valId,
    store_id: config.storeId,
    store_passwd: config.storePassword,
    format: "json",
    v: "1",
  });

  let response: Response;

  try {
    response = await fetch(
      `${config.baseUrl}/validator/api/validationserverAPI.php?${params.toString()}`,
      { headers: { Accept: "application/json" }, cache: "no-store" }
    );
  } catch {
    return {
      valid: false,
      error: "Could not reach the payment gateway. Please try again.",
    };
  }

  const payload = (await response
    .json()
    .catch(() => null)) as ValidationPayload | null;

  const status = payload?.status ?? "";

  if (!response.ok || (status !== "VALID" && status !== "VALIDATED")) {
    return {
      valid: false,
      error: `The payment could not be validated (${status || "unknown status"}).`,
    };
  }

  const amount = Number(payload?.amount);

  return {
    valid: true,
    tranId: payload?.tran_id,
    amount: Number.isFinite(amount) ? amount : undefined,
    method: payload?.card_type || payload?.card_brand || undefined,
  };
}
