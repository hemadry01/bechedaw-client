import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import {
  getOrderById,
  appOrigin,
  safeReturnTo,
  setOrderPayment,
} from "@/features/payment/server";
import {
  createSslcommerzSession,
  getSslcommerzConfig,
} from "@/features/payment/sslcommerz";
import { auth } from "@/lib/auth";

/**
 * Buyer: opens an SSLCommerz hosted checkout for one of their orders.
 * The buyer is taken from the session and the amount from the order record,
 * never from the request.
 */
export async function POST(request: Request) {
  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to pay for your order." },
      { status: 401 }
    );
  }

  if (!getSslcommerzConfig()) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Online payment is not configured yet. Add the SSLCommerz credentials to the environment.",
      },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    orderId?: unknown;
    returnTo?: unknown;
  } | null;

  const orderId = typeof body?.orderId === "string" ? body.orderId : "";

  if (!ObjectId.isValid(orderId)) {
    return NextResponse.json(
      { success: false, message: "Choose a valid order." },
      { status: 400 }
    );
  }

  try {
    const order = await getOrderById(orderId);

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    if (String(order.buyerId) !== session.user.id) {
      return NextResponse.json(
        { success: false, message: "You can only pay for your own orders." },
        { status: 403 }
      );
    }

    if (order.paymentStatus === "paid") {
      return NextResponse.json(
        { success: false, message: "This order is already paid." },
        { status: 409 }
      );
    }

    if (order.status === "cancelled") {
      return NextResponse.json(
        { success: false, message: "This order was cancelled." },
        { status: 400 }
      );
    }

    const amount = Number(order.totalPrice);

    if (!Number.isFinite(amount) || amount < 0) {
      return NextResponse.json(
        { success: false, message: "This order has an invalid total." },
        { status: 400 }
      );
    }

    const returnTo = safeReturnTo(body?.returnTo);
    const origin = appOrigin(request);
    const callback = (name: string) =>
      `${origin}/api/payments/sslcommerz/${name}?returnTo=${encodeURIComponent(returnTo)}`;

    const result = await createSslcommerzSession({
      orderId,
      amount,
      customerName: session.user.name,
      customerEmail: session.user.email,
      successUrl: callback("success"),
      failUrl: callback("fail"),
      cancelUrl: callback("cancel"),
    });

    if (!result.gatewayUrl) {
      return NextResponse.json(
        {
          success: false,
          message: result.error ?? "Payment could not be started.",
        },
        { status: 502 }
      );
    }

    await setOrderPayment(orderId, {
      paymentStatus: "pending",
      paymentGateway: "sslcommerz",
      paymentSessionKey: result.sessionKey ?? null,
      paymentReturnTo: returnTo,
      paymentInitiatedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Payment session created.",
      data: { gatewayUrl: result.gatewayUrl },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "The order service is unavailable." },
      { status: 502 }
    );
  }
}
