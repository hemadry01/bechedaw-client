import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { callOrdersApi, API_BASE_URL } from "@/features/order/server";
import { db } from "@/lib/auth";

export const DEFAULT_RETURN_TO = "/dashboard/orders";

/** Origin the payment gateway should call back on. */
export function appOrigin(request: Request): string {
  // The env value may carry an inline comment ("http://host # note").
  const configured = process.env.BETTER_AUTH_URL?.trim().split(/\s+/)[0];

  return (configured || new URL(request.url).origin).replace(/\/$/, "");
}

/** Only local dashboard paths are accepted, so the gateway can't redirect off-site. */
export function safeReturnTo(value: unknown): string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//")
  ) {
    return DEFAULT_RETURN_TO;
  }

  return value;
}

/** Sends the buyer back to the dashboard with the payment outcome. */
export function paymentRedirect(
  request: Request,
  returnTo: string,
  payment: "success" | "failed" | "cancelled"
): NextResponse {
  const target = new URL(returnTo, appOrigin(request));
  target.searchParams.set("payment", payment);

  return NextResponse.redirect(target, 303);
}

/**
 * The backend order API returns plain order documents. Payment fields are
 * written by this app onto the same document (the backend has no payment
 * module yet), so they come back with the order.
 */
export type BackendOrder = {
  _id?: string;
  listingId?: string;
  buyerId?: string;
  sellerId?: string;
  quantity?: number;
  totalPrice?: number;
  status?: string;
  paymentStatus?: string;
  paymentMethod?: string | null;
  transactionId?: string | null;
  paidAt?: string | null;
  [key: string]: unknown;
};

/** Loads one order from the backend order API, or null when it doesn't exist. */
export async function getOrderById(
  orderId: string
): Promise<BackendOrder | null> {
  if (!API_BASE_URL || !ObjectId.isValid(orderId)) return null;

  const { payload, status } = await callOrdersApi(
    `/${encodeURIComponent(orderId)}`
  );
  const order = (payload as { data?: BackendOrder } | null)?.data;

  return status === 200 && order ? order : null;
}

/** Writes payment metadata onto an order document. */
export async function setOrderPayment(
  orderId: string,
  fields: Record<string, unknown>
): Promise<void> {
  if (!ObjectId.isValid(orderId)) return;

  await db.collection("orders").updateOne(
    { _id: new ObjectId(orderId) },
    {
      $set: {
        ...fields,
        paymentUpdatedAt: new Date().toISOString(),
      },
    }
  );
}

/**
 * Records a failed/cancelled payment, but never downgrades an order that has
 * already been paid.
 */
export async function setOrderPaymentUnlessPaid(
  orderId: string,
  fields: Record<string, unknown>
): Promise<void> {
  if (!ObjectId.isValid(orderId)) return;

  await db.collection("orders").updateOne(
    { _id: new ObjectId(orderId), paymentStatus: { $ne: "paid" } },
    {
      $set: {
        ...fields,
        paymentUpdatedAt: new Date().toISOString(),
      },
    }
  );
}
