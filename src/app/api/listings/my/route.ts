import { NextResponse } from "next/server";

import { API_BASE_URL, callListingsApi, serviceUnavailable } from "@/features/listing/server";
import { auth } from "@/lib/auth";
import { getUserRole } from "@/lib/user-role";

/**
 * Seller: the signed-in user's own listings.
 * Admins may pass `?sellerId=` to inspect another seller's listings.
 */
export async function GET(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to view your listings." },
      { status: 401 }
    );
  }

  const role = getUserRole(session.user.role);

  if (role !== "SELL" && role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Only sellers can view their listings." },
      { status: 403 }
    );
  }

  const requestedSellerId = new URL(request.url).searchParams.get("sellerId");
  const sellerId =
    role === "ADMIN" && requestedSellerId
      ? requestedSellerId
      : session.user.id;

  try {
    const { payload, status } = await callListingsApi(
      `/my-listings?sellerId=${encodeURIComponent(sellerId)}`
    );

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the marketplace service.",
      },
      { status }
    );
  } catch {
    return serviceUnavailable();
  }
}
