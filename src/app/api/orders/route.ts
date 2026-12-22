import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import {
  API_BASE_URL,
  callOrdersApi,
  requireAdmin,
  serviceUnavailable,
  withOrderDetails,
} from "@/features/order/server";
import { auth } from "@/lib/auth";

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

/**
 * Buyer: places an order for a listing.
 * The buyer id always comes from the session, never from the request.
 */
export async function POST(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to place an order." },
      { status: 401 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    listingId?: unknown;
    quantity?: unknown;
  } | null;

  const listingId = typeof body?.listingId === "string" ? body.listingId : "";
  const quantity = Number(body?.quantity);

  if (!ObjectId.isValid(listingId)) {
    return NextResponse.json(
      { success: false, message: "Choose a valid listing." },
      { status: 400 }
    );
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    return NextResponse.json(
      {
        success: false,
        message: "Quantity must be a whole number of at least 1.",
      },
      { status: 400 }
    );
  }

  try {
    const { payload, status } = await callOrdersApi("", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId, quantity, buyerId: session.user.id }),
    });

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the order service.",
      },
      { status }
    );
  } catch {
    return serviceUnavailable();
  }
}
