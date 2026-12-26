import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import {
  MAX_ORDER_QUANTITY,
  updateOrderQuantity,
} from "@/features/order/server";
import { getOrderById } from "@/features/payment/server";
import { auth } from "@/lib/auth";

/**
 * Buyer: adjusts the quantity of one of their own pending, unpaid orders.
 * The buyer id always comes from the session, never from the request.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to update your order." },
      { status: 401 }
    );
  }

  const { id } = await params;

  if (!ObjectId.isValid(id)) {
    return NextResponse.json(
      { success: false, message: "Choose a valid order." },
      { status: 400 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    quantity?: unknown;
  } | null;
  const quantity = Number(body?.quantity);

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_ORDER_QUANTITY) {
    return NextResponse.json(
      {
        success: false,
        message: `Quantity must be a whole number between 1 and ${MAX_ORDER_QUANTITY}.`,
      },
      { status: 400 }
    );
  }

  try {
    const order = await getOrderById(id);

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    if (String(order.buyerId) !== session.user.id) {
      return NextResponse.json(
        { success: false, message: "You can only update your own orders." },
        { status: 403 }
      );
    }

    if (order.status !== "pending") {
      return NextResponse.json(
        {
          success: false,
          message: "Only pending orders can have their quantity changed.",
        },
        { status: 409 }
      );
    }

    if (order.paymentStatus === "paid" || order.paymentStatus === "pending") {
      return NextResponse.json(
        {
          success: false,
          message:
            "This order is already being paid for. Finish or cancel the payment before changing the quantity.",
        },
        { status: 409 }
      );
    }

    const updated = await updateOrderQuantity(id, quantity);

    if (!updated) {
      return NextResponse.json(
        {
          success: false,
          message: "The order changed. Refresh your dashboard and try again.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Quantity updated successfully.",
      data: updated,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "The order service is unavailable." },
      { status: 502 }
    );
  }
}
