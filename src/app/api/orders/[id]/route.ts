import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  callOrdersApi,
  requireAdmin,
  serviceUnavailable,
} from "@/features/order/server";
import { isOrderStatus, ORDER_STATUSES } from "@/features/order/types";
import { auth } from "@/lib/auth";
import { getUserRole } from "@/lib/user-role";

/**
 * Updates an order's status.
 * Admins can update any order; sellers only orders on their own listings.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to manage orders." },
      { status: 401 }
    );
  }

  const role = getUserRole(session.user.role);

  if (role !== "ADMIN" && role !== "SELL") {
    return NextResponse.json(
      { success: false, message: "Only sellers and admins can manage orders." },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    status?: unknown;
  } | null;

  if (!isOrderStatus(body?.status)) {
    return NextResponse.json(
      {
        success: false,
        message: `Status must be one of: ${ORDER_STATUSES.join(", ")}.`,
      },
      { status: 400 }
    );
  }

  const { id } = await params;

  try {
    if (role !== "ADMIN") {
      // Sellers may only touch orders on their own listings, verified against
      // the backend record rather than the request.
      const { payload: orderPayload } = await callOrdersApi(
        `/${encodeURIComponent(id)}`
      );
      const order = (
        orderPayload as { data?: { sellerId?: string } } | null
      )?.data;

      if (!order) {
        return NextResponse.json(
          { success: false, message: "Order not found." },
          { status: 404 }
        );
      }

      if (String(order.sellerId) !== session.user.id) {
        return NextResponse.json(
          {
            success: false,
            message: "You can only update orders on your own listings.",
          },
          { status: 403 }
        );
      }
    }

    const sellerQuery =
      role === "ADMIN"
        ? ""
        : `?sellerId=${encodeURIComponent(session.user.id)}`;
    const { payload, status } = await callOrdersApi(
      `/${encodeURIComponent(id)}/status${sellerQuery}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: body.status }),
      }
    );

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

/** Permanently removes an order (admin only). */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!API_BASE_URL) return serviceUnavailable();

  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await params;

  try {
    const { payload: orderPayload } = await callOrdersApi(
      `/${encodeURIComponent(id)}`
    );
    const order = (
      orderPayload as { data?: { buyerId?: string } } | null
    )?.data;

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    const buyerId = String(order.buyerId ?? "");
    const buyerQuery = buyerId
      ? `?buyerId=${encodeURIComponent(buyerId)}`
      : "";

    const { payload, status } = await callOrdersApi(
      `/${encodeURIComponent(id)}${buyerQuery}`,
      { method: "DELETE" }
    );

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
