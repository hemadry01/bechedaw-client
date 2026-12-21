import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  callOrdersApi,
  serviceUnavailable,
  withOrderDetails,
} from "@/features/order/server";
import { auth } from "@/lib/auth";
import { getUserRole } from "@/lib/user-role";

/**
 * Seller: orders placed on the signed-in seller's listings.
 * Admins may pass `?sellerId=` to inspect another seller's orders.
 */
export async function GET(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to view your sales." },
      { status: 401 }
    );
  }

  const role = getUserRole(session.user.role);

  if (role !== "SELL" && role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Only sellers can view their sales." },
      { status: 403 }
    );
  }

  const requestedSellerId = new URL(request.url).searchParams.get("sellerId");
  const sellerId =
    role === "ADMIN" && requestedSellerId
      ? requestedSellerId
      : session.user.id;

  try {
    const { payload, status } = await callOrdersApi(
      `/seller-orders?sellerId=${encodeURIComponent(sellerId)}`
    );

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
