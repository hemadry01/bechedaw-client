import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { API_BASE_URL } from "@/features/order/server";
import {
  getOrderById,
  safeReturnTo,
  setOrderPayment,
} from "@/features/payment/server";
import { auth, db } from "@/lib/auth";

type InitiatePaymentResponse = {
  success?: boolean;
  message?: string;
  data?: {
    transactionId?: string;
    paymentUrl?: string;
  };
};

/**
 * Buyer: starts a payment through the backend payment API.
 * The order, amount and buyer details are resolved from the session and the
 * stored order, never from the request body.
 */
export async function POST(request: Request) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { success: false, message: "The payment service is unavailable." },
      { status: 502 }
    );
  }

  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to pay for your order." },
      { status: 401 }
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

    const productName = await getListingTitle(order.listingId);
    const returnTo = safeReturnTo(body?.returnTo);

    const response = await fetch(`${API_BASE_URL}/api/v1/payments/initiate`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        orderId,
        buyerId: session.user.id,
        amount,
        customerName: session.user.name,
        customerEmail: session.user.email,
        customerPhone: "01700000000",
        customerAddress: "N/A",
        productName,
        returnTo,
      }),
      cache: "no-store",
    });

    const payload = (await response
      .json()
      .catch(() => null)) as InitiatePaymentResponse | null;
    const paymentUrl = payload?.data?.paymentUrl;
    const transactionId = payload?.data?.transactionId;

    if (!response.ok || !payload?.success || !paymentUrl) {
      return NextResponse.json(
        {
          success: false,
          message: payload?.message ?? "Payment could not be started.",
        },
        { status: response.ok ? 502 : response.status }
      );
    }

    await setOrderPayment(orderId, {
      paymentStatus: "pending",
      paymentGateway: "sslcommerz",
      paymentSessionKey: transactionId ?? null,
      transactionId: transactionId ?? null,
      paymentReturnTo: returnTo,
      paymentInitiatedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: payload.message ?? "Payment session created.",
      data: { gatewayUrl: paymentUrl, transactionId },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "The payment service is unavailable." },
      { status: 502 }
    );
  }
}

async function getListingTitle(listingId: unknown): Promise<string> {
  const id = String(listingId ?? "");

  if (ObjectId.isValid(id)) {
    try {
      const listing = await db
        .collection("listings")
        .findOne(
          { _id: new ObjectId(id) },
          { projection: { title: 1 } }
        );

      if (typeof listing?.title === "string" && listing.title.trim()) {
        return listing.title.trim();
      }
    } catch {
      // Fall back to a generic product name when the lookup fails.
    }
  }

  return "Bechedaw order";
}
