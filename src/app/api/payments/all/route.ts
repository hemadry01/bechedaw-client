import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  requireAdmin,
  serviceUnavailable,
} from "@/features/order/server";
import {
  withPaymentDetails,
  type PaymentsApiPayload,
} from "@/features/payment/server";

/**
 * Admin: every payment transaction from the backend payment API, enriched
 * with order, listing and buyer/seller details from the shared database.
 */
export async function GET(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/payments/all`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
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
