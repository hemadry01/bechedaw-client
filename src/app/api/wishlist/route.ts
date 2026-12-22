import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import {
  API_BASE_URL,
  callWishlistApi,
  getSession,
  serviceUnavailable,
  unauthorized,
} from "@/features/wishlist/server";

const unexpectedResponse = {
  success: false,
  message: "Unexpected response from the wishlist service.",
};

/** Buyer: the signed-in user's wishlist. */
export async function GET(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await getSession(request);
  if (!session) return unauthorized();

  try {
    const { payload, status } = await callWishlistApi(
      `/my-wishlist?userId=${encodeURIComponent(session.user.id)}`
    );

    return NextResponse.json(payload ?? unexpectedResponse, { status });
  } catch {
    return serviceUnavailable();
  }
}

/**
 * Buyer: adds or removes a listing from the wishlist (toggle).
 * The user id always comes from the session, never from the request.
 */
export async function POST(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await getSession(request);
  if (!session) return unauthorized();

  const body = (await request.json().catch(() => null)) as {
    listingId?: unknown;
  } | null;

  const listingId = typeof body?.listingId === "string" ? body.listingId : "";

  if (!ObjectId.isValid(listingId)) {
    return NextResponse.json(
      { success: false, message: "Choose a valid listing." },
      { status: 400 }
    );
  }

  try {
    const { payload, status } = await callWishlistApi("/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId, userId: session.user.id }),
    });

    return NextResponse.json(payload ?? unexpectedResponse, { status });
  } catch {
    return serviceUnavailable();
  }
}

/** Buyer: clears the signed-in user's wishlist. */
export async function DELETE(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await getSession(request);
  if (!session) return unauthorized();

  try {
    const { payload, status } = await callWishlistApi(
      `/my-wishlist?userId=${encodeURIComponent(session.user.id)}`,
      { method: "DELETE" }
    );

    return NextResponse.json(payload ?? unexpectedResponse, { status });
  } catch {
    return serviceUnavailable();
  }
}
