import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  callOrdersApi,
  requireAdmin,
  serviceUnavailable,
  withOrderDetails,
} from "@/features/order/server";

/**
 * Admin: every order from the backend order API, enriched with the listing
 * title and the buyer/seller names.
 */
export async function GET(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const { payload, status } = await callOrdersApi("");

    return NextResponse.json(
      payload
        ? await withOrderDetails(payload)
        : {
            success: false,
            message: "Unexpected response from the order service.",
          },
      { status }
    );
  } catch {
    return serviceUnavailable();
  }
}
