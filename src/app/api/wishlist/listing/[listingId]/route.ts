import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import {
  API_BASE_URL,
  callWishlistApi,
  getSession,
  serviceUnavailable,
  unauthorized,
} from "@/features/wishlist/server";

/** Buyer: removes one listing from the signed-in user's wishlist. */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ listingId: string }> }
) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await getSession(request);
  if (!session) return unauthorized();

  const { listingId } = await params;

  if (!ObjectId.isValid(listingId)) {
    return NextResponse.json(
      { success: false, message: "Choose a valid listing." },
      { status: 400 }
    );
  }

  try {
    const { payload, status } = await callWishlistApi(
      `/listing/${encodeURIComponent(listingId)}?userId=${encodeURIComponent(
        session.user.id
      )}`,
      { method: "DELETE" }
    );

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the wishlist service.",
      },
      { status }
    );
  } catch {
    return serviceUnavailable();
  }
}
