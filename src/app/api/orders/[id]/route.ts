import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  callOrdersApi,
  requireAdmin,
  serviceUnavailable,
} from "@/features/order/server";
import { isOrderStatus, ORDER_STATUSES } from "@/features/order/types";

/** Updates an order's status (admin only). */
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
    const { payload, status } = await callOrdersApi(
      `/${encodeURIComponent(id)}/status`,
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
    const { payload, status } = await callOrdersApi(
      `/${encodeURIComponent(id)}`,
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
