import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  callListingsApi,
  requireAdmin,
  serviceUnavailable,
} from "@/features/listing/server";
import { auth } from "@/lib/auth";
import { getUserRole } from "@/lib/user-role";

const ADMIN_STATUSES = ["approved", "rejected", "sold"] as const;

/** Updates a listing's moderation status (admin only). */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!API_BASE_URL) return serviceUnavailable();

  const denied = await requireAdmin(request);
  if (denied) return denied;

  const body = (await request.json().catch(() => null)) as {
    status?: unknown;
  } | null;
  const status = ADMIN_STATUSES.find((value) => value === body?.status);

  if (!status) {
    return NextResponse.json(
      {
        success: false,
        message: `Status must be one of: ${ADMIN_STATUSES.join(", ")}.`,
      },
      { status: 400 }
    );
  }

  const { id } = await params;

  try {
    const { payload, status: httpStatus } = await callListingsApi(
      `/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }
    );

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the marketplace service.",
      },
      { status: httpStatus }
    );
  } catch {
    return serviceUnavailable();
  }
}

/** Permanently removes a listing (admins, or sellers removing their own). */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to manage listings." },
      { status: 401 }
    );
  }

  const role = getUserRole(session.user.role);

  if (role !== "ADMIN" && role !== "SELL") {
    return NextResponse.json(
      {
        success: false,
        message: "Only sellers and admins can manage listings.",
      },
      { status: 403 }
    );
  }

  const { id } = await params;

  try {
    // Resolve the listing's owner from the backend record rather than the
    // request: sellers may only remove their own listings, and the backend
    // delete endpoint scopes the removal to the owner's id.
    const { payload: listingPayload } = await callListingsApi(
      `/${encodeURIComponent(id)}`
    );
    const listing = (
      listingPayload as { data?: { sellerId?: string } } | null
    )?.data;

    if (!listing) {
      return NextResponse.json(
        { success: false, message: "Listing not found." },
        { status: 404 }
      );
    }

    if (role !== "ADMIN" && String(listing.sellerId) !== session.user.id) {
      return NextResponse.json(
        {
          success: false,
          message: "You can only remove your own listings.",
        },
        { status: 403 }
      );
    }

    const sellerId = String(listing.sellerId ?? "");

    if (!sellerId) {
      return NextResponse.json(
        { success: false, message: "Listing owner is missing." },
        { status: 409 }
      );
    }

    const { payload, status } = await callListingsApi(
      `/${encodeURIComponent(id)}?sellerId=${encodeURIComponent(sellerId)}`,
      { method: "DELETE" }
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
