import { sortOrders, toOrder } from "./mappers";
import type { ApiOrder, Order, OrderStatus } from "./types";

type OrdersPayload = {
  message?: string;
  data?: ApiOrder | ApiOrder[];
};

const NETWORK_ERROR = "Unable to reach the order service. Please try again.";

async function readPayload(response: Response): Promise<OrdersPayload | null> {
  return response.json().catch(() => null);
}

function toOrderList(payload: OrdersPayload | null): Order[] {
  const items = Array.isArray(payload?.data)
    ? payload.data
    : payload?.data
      ? [payload.data]
      : [];

  return sortOrders(
    items.map(toOrder).filter((order): order is Order => order !== null)
  );
}

async function fetchOrders(url: string): Promise<{
  orders: Order[];
  error?: string;
}> {
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const payload = await readPayload(response);

    if (!response.ok) {
      return {
        orders: [],
        error: payload?.message ?? "Orders could not be loaded.",
      };
    }

    return { orders: toOrderList(payload) };
  } catch {
    return { orders: [], error: NETWORK_ERROR };
  }
}

/** Admin: loads every order through the app's orders route. */
export async function fetchAllOrders(): Promise<{
  orders: Order[];
  error?: string;
}> {
  return fetchOrders("/api/orders");
}

/** Seller: loads the orders placed on the signed-in seller's listings. */
export async function fetchSellerOrders(): Promise<{
  orders: Order[];
  error?: string;
}> {
  return fetchOrders("/api/orders/seller");
}

/** Buyer: loads the signed-in user's own purchases. */
export async function fetchMyOrders(): Promise<{
  orders: Order[];
  error?: string;
}> {
  return fetchOrders("/api/orders/mine");
}

export type CreateOrderInput = {
  listingId: string;
  quantity: number;
};

/**
 * Buyer: places an order for a listing.
 * The buyer is taken from the session by the app's orders route.
 */
export async function createOrder(
  input: CreateOrderInput
): Promise<{ order?: Order; error?: string }> {
  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });
    const payload = await readPayload(response);

    if (!response.ok) {
      return {
        error: payload?.message ?? "The order could not be placed.",
      };
    }

    const order =
      payload?.data && !Array.isArray(payload.data)
        ? toOrder(payload.data)
        : null;

    return { order: order ?? undefined };
  } catch {
    return { error: NETWORK_ERROR };
  }
}

/**
 * Buyer: changes the quantity on a pending, unpaid order.
 * The new total price is recalculated by the app's orders route.
 */
export async function updateOrderQuantity(
  orderId: string,
  quantity: number
): Promise<{ quantity?: number; totalPrice?: number; error?: string }> {
  try {
    const response = await fetch(
      `/api/orders/${encodeURIComponent(orderId)}/quantity`,
      {
        method: "PATCH",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ quantity }),
      }
    );
    const payload = await readPayload(response);
    const data = payload?.data as
      | { quantity?: number; totalPrice?: number }
      | undefined;

    if (!response.ok) {
      return {
        error: payload?.message ?? "The quantity could not be updated.",
      };
    }

    return {
      quantity: Number(data?.quantity),
      totalPrice: Number(data?.totalPrice),
    };
  } catch {
    return { error: NETWORK_ERROR };
  }
}

/** Buyer: cancels one of their own pending, unpaid orders. */
export async function cancelOrder(
  orderId: string
): Promise<{ error?: string }> {
  return mutate(`/api/orders/${encodeURIComponent(orderId)}/cancel`, {
    method: "PATCH",
  });
}

/** Admin: moves an order to another status. */
export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<{ error?: string }> {
  return mutate(`/api/orders/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

/** Admin: permanently removes an order. */
export async function deleteOrder(id: string): Promise<{ error?: string }> {
  return mutate(`/api/orders/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

async function mutate(
  url: string,
  init: { method: string; body?: string }
): Promise<{ error?: string }> {
  try {
    const response = await fetch(url, {
      method: init.method,
      headers: init.body ? { "Content-Type": "application/json" } : undefined,
      body: init.body,
    });
    const payload = await readPayload(response);

    if (!response.ok) {
      return {
        error: payload?.message ?? "The order could not be updated.",
      };
    }

    return {};
  } catch {
    return { error: NETWORK_ERROR };
  }
}
