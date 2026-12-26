import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  serviceUnavailable,
} from "@/features/order/server";
import {
  withPaymentDetails,
  type PaymentsApiPayload,
} from "@/features/payment/server";
import { auth } from "@/lib/auth";
import { getUserRole } from "@/lib/user-role";

/**
 * Seller: payments linked to the signed-in seller's orders/listings.
 * The seller id comes from the session, never from the request.
 */
export async function GET(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to view your payments." },
      { status: 401 }
    );
  }

  const role = getUserRole(session.user.role);

  if (role !== "SELL" && role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Only sellers can view their payments." },
      { status: 403 }
    );
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/payments/my-payments?sellerId=${encodeURIComponent(
        session.user.id
      )}`,
      {
        headers: { Accept: "application/json" },
        cache: "no-store",
      }
    );
    const payload = (await response
      .json()
      .catch(() => null)) as PaymentsApiPayload | null;

    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          message: "Unexpected response from the payment service.",
        },
        { status: response.ok ? 502 : response.status }
      );
    }

    return NextResponse.json(
      response.ok ? await withPaymentDetails(payload) : payload,
      { status: response.status }
    );
  } catch {
    return serviceUnavailable();
  }
}
