import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth, db } from "@/lib/auth";
import { getUserRole } from "@/lib/user-role";
import { MAX_ORDER_QUANTITY as MAX_QUANTITY } from "./types";

export const API_BASE_URL = process.env.BASE_URL;
export const MAX_ORDER_QUANTITY = MAX_QUANTITY;

export type OrderApiPayload = {
  success?: boolean;
  message?: string;
  data?: unknown;
};

export function serviceUnavailable() {
  return NextResponse.json(
    { success: false, message: "The order service is unavailable." },
    { status: 502 }
  );
}

/** Returns a 401/403 response unless the request comes from a signed-in admin. */
export async function requireAdmin(
  request: Request
): Promise<NextResponse | null> {
  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to manage orders." },
      { status: 401 }
    );
  }

  if (getUserRole(session.user.role) !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Only admins can manage orders." },
      { status: 403 }
    );
  }

  return null;
}

/** Calls the Bechedaw order API and returns its JSON payload and status. */
export async function callOrdersApi(
  path: string,
  init?: RequestInit
): Promise<{ payload: OrderApiPayload | null; status: number }> {
  const response = await fetch(`${API_BASE_URL}/api/v1/orders${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  const payload = (await response
    .json()
    .catch(() => null)) as OrderApiPayload | null;

  return { payload, status: response.status };
}

type OrderRecord = {
  listingId?: unknown;
  buyerId?: unknown;
  sellerId?: unknown;
  [key: string]: unknown;
};

type ListingDoc = {
  _id?: unknown;
  title?: string;
  price?: number;
};

type UserDoc = {
  _id?: unknown;
  name?: string;
  email?: string;
};

function toObjectIds(values: unknown[]): ObjectId[] {
  const ids = new Map<string, ObjectId>();

  for (const value of values) {
    const id = String(value ?? "");

    if (ObjectId.isValid(id) && !ids.has(id)) {
      ids.set(id, new ObjectId(id));
    }
  }

  return [...ids.values()];
}

async function findListings(ids: ObjectId[]): Promise<ListingDoc[]> {
  if (ids.length === 0) return [];

  try {
    return (await db
      .collection("listings")
      .find({ _id: { $in: ids } })
      .toArray()) as ListingDoc[];
  } catch {
    return [];
  }
}

async function findUsers(ids: ObjectId[]): Promise<UserDoc[]> {
  if (ids.length === 0) return [];

  try {
    return (await db
      .collection("user")
      .find({ _id: { $in: ids } })
      .toArray()) as UserDoc[];
  } catch {
    return [];
  }
}

/**
 * Updates the quantity (and derived total) of an unpaid pending order.
 * The backend order API has no quantity endpoint, so this writes to the same
 * `orders` collection that the backend and the payment routes use.
 * Returns null when the order is missing, paid, or changed concurrently.
 */
export async function updateOrderQuantity(
  orderId: string,
  quantity: number
): Promise<{ quantity: number; totalPrice: number } | null> {
  if (!ObjectId.isValid(orderId)) return null;

  try {
    const order = (await db
      .collection("orders")
      .findOne({ _id: new ObjectId(orderId) })) as
      | { quantity?: unknown; totalPrice?: unknown }
      | null;

    if (!order) return null;

    const currentQuantity = Number(order.quantity);
    const currentTotal = Number(order.totalPrice);

    if (
      !Number.isInteger(currentQuantity) ||
      currentQuantity < 1 ||
      !Number.isFinite(currentTotal) ||
      currentTotal < 0
    ) {
      return null;
    }

    const unitPrice = currentTotal / currentQuantity;
    const totalPrice = Math.round(unitPrice * quantity * 100) / 100;

    const result = await db.collection("orders").updateOne(
      {
        _id: new ObjectId(orderId),
        status: "pending",
        paymentStatus: { $in: [null, "unpaid", "failed", "cancelled"] },
        quantity: currentQuantity,
        totalPrice: currentTotal,
      },
      {
        $set: {
          quantity,
          totalPrice,
          updatedAt: new Date(),
        },
      }
    );

    return result.matchedCount > 0 ? { quantity, totalPrice } : null;
  } catch {
    return null;
  }
}

/**
 * Cancels an unpaid pending order in the `orders` collection shared by the
 * backend and payment routes. Returns false when the order is missing, paid,
 * or changed concurrently.
 */
export async function cancelPendingOrder(orderId: string): Promise<boolean> {
  if (!ObjectId.isValid(orderId)) return false;

  try {
    const result = await db.collection("orders").updateOne(
      {
        _id: new ObjectId(orderId),
        status: "pending",
        paymentStatus: { $in: [null, "unpaid", "failed", "cancelled"] },
      },
      {
        $set: {
          status: "cancelled",
          paymentStatus: "cancelled",
          updatedAt: new Date(),
        },
      }
    );

    return result.matchedCount > 0;
  } catch {
    return false;
  }
}

/**
 * Joins the listing title/price and the buyer/seller names onto every order.
 * Best effort: orders still render when the database lookup fails.
 */
export async function withOrderDetails(
  payload: OrderApiPayload
): Promise<OrderApiPayload> {
  if (!Array.isArray(payload.data)) return payload;

  const orders = payload.data as OrderRecord[];
  const [listings, users] = await Promise.all([
    findListings(toObjectIds(orders.map((order) => order.listingId))),
    findUsers(
      toObjectIds(
        orders.flatMap((order) => [order.buyerId, order.sellerId])
      )
    ),
  ]);

  const listingsById = new Map(
    listings.map((listing) => [String(listing._id), listing])
  );
  const usersById = new Map(users.map((user) => [String(user._id), user]));

  return {
    ...payload,
    data: orders.map((order) => {
      const listing = listingsById.get(String(order.listingId));
      const buyer = usersById.get(String(order.buyerId));
      const seller = usersById.get(String(order.sellerId));

      return {
        ...order,
        listingTitle: listing?.title ?? null,
        listingPrice: listing?.price ?? null,
        buyerName: buyer?.name ?? null,
        buyerEmail: buyer?.email ?? null,
        sellerName: seller?.name ?? null,
        sellerEmail: seller?.email ?? null,
      };
    }),
  };
}
