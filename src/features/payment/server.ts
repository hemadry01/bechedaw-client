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

export type PaymentsApiPayload = {
  success?: boolean;
  message?: string;
  data?: unknown;
};

type PaymentRecordDoc = {
  buyerId?: unknown;
  orderId?: unknown;
  [key: string]: unknown;
};

type OrderRecordDoc = {
  _id?: unknown;
  buyerId?: unknown;
  listingId?: unknown;
  sellerId?: unknown;
  status?: string;
  paymentStatus?: string;
  totalPrice?: unknown;
};

type ListingRecordDoc = {
  _id?: unknown;
  title?: string;
};

type UserRecordDoc = {
  _id?: unknown;
  name?: string;
  email?: string;
};

function collectObjectIds(values: unknown[]): ObjectId[] {
  const ids = new Map<string, ObjectId>();

  for (const value of values) {
    const id = String(value ?? "");

    if (ObjectId.isValid(id) && !ids.has(id)) {
      ids.set(id, new ObjectId(id));
    }
  }

  return [...ids.values()];
}

async function findPaymentOrders(ids: ObjectId[]): Promise<OrderRecordDoc[]> {
  if (ids.length === 0) return [];

  try {
    return (await db
      .collection("orders")
      .find({ _id: { $in: ids } })
      .toArray()) as OrderRecordDoc[];
  } catch {
    return [];
  }
}

async function findPaymentListings(
  ids: ObjectId[]
): Promise<ListingRecordDoc[]> {
  if (ids.length === 0) return [];

  try {
    return (await db
      .collection("listings")
      .find({ _id: { $in: ids } }, { projection: { title: 1 } })
      .toArray()) as ListingRecordDoc[];
  } catch {
    return [];
  }
}

async function findPaymentUsers(ids: ObjectId[]): Promise<UserRecordDoc[]> {
  if (ids.length === 0) return [];

  try {
    return (await db
      .collection("user")
      .find({ _id: { $in: ids } }, { projection: { name: 1, email: 1 } })
      .toArray()) as UserRecordDoc[];
  } catch {
    return [];
  }
}

/**
 * Joins buyer, seller, order and listing details onto payment transactions
 * returned by the backend payment API. Best effort so payments still render
 * when a lookup fails.
 */
export async function withPaymentDetails(
  payload: PaymentsApiPayload
): Promise<PaymentsApiPayload> {
  if (!Array.isArray(payload.data)) return payload;

  const payments = payload.data as PaymentRecordDoc[];
  const orders = await findPaymentOrders(
    collectObjectIds(payments.map((payment) => payment.orderId))
  );
  const ordersById = new Map(orders.map((order) => [String(order._id), order]));

  const [listings, users] = await Promise.all([
    findPaymentListings(
      collectObjectIds(orders.map((order) => order.listingId))
    ),
    findPaymentUsers(
      collectObjectIds([
        ...payments.map((payment) => payment.buyerId),
        ...orders.map((order) => order.buyerId),
      ])
    ),
  ]);

  const listingsById = new Map(
    listings.map((listing) => [String(listing._id), listing])
  );
  const usersById = new Map(users.map((user) => [String(user._id), user]));

  return {
    ...payload,
    data: payments.map((payment) => {
      const order = ordersById.get(String(payment.orderId));
      const buyer = usersById.get(String(payment.buyerId ?? order?.buyerId));
      const seller = usersById.get(String(order?.sellerId));
      const listing = listingsById.get(String(order?.listingId));
      const orderTotal = Number(order?.totalPrice);

      return {
        ...payment,
        buyerName: buyer?.name ?? null,
        buyerEmail: buyer?.email ?? null,
        listingId: order?.listingId ? String(order.listingId) : null,
        listingTitle: listing?.title ?? null,
        sellerName: seller?.name ?? null,
        sellerEmail: seller?.email ?? null,
        orderStatus: order?.status ?? null,
        orderPaymentStatus: order?.paymentStatus ?? null,
        orderTotalPrice: Number.isFinite(orderTotal) ? orderTotal : null,
      };
    }),
  };
}
