import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { cancelPendingOrder } from "@/features/order/server";
import { getOrderById } from "@/features/payment/server";
import { auth } from "@/lib/auth";

/**
 * Buyer: cancels one of their own pending, unpaid orders.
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
      { success: false, message: "Sign in to cancel your order." },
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
        { success: false, message: "You can only cancel your own orders." },
        { status: 403 }
      );
    }

    if (order.status !== "pending") {
      return NextResponse.json(
        {
          success: false,
          message: "Only pending orders can be cancelled.",
        },
        { status: 409 }
      );
    }

    if (order.paymentStatus === "paid" || order.paymentStatus === "pending") {
      return NextResponse.json(
        {
          success: false,
          message:
            "This order is already being paid for. Finish the payment before cancelling the order.",
        },
        { status: 409 }
      );
    }

    const cancelled = await cancelPendingOrder(id);

    if (!cancelled) {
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
      message: "Order cancelled successfully.",
      data: { id, status: "cancelled" },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "The order service is unavailable." },
      { status: 502 }
    );
  }
}
