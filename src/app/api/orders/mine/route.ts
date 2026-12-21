import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  callOrdersApi,
  serviceUnavailable,
  withOrderDetails,
} from "@/features/order/server";
import { auth } from "@/lib/auth";

/** Buyer: the signed-in user's own purchases. */
export async function GET(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to view your purchases." },
      { status: 401 }
    );
  }

  try {
    const { payload, status } = await callOrdersApi(
      `/my-orders?buyerId=${encodeURIComponent(session.user.id)}`
    );

    return NextResponse.json(
      payload
        ? await withOrderDetails(payload)
        : {
            success: false,
            message: "Unexpected response from the order service.",
          },
      { status }
    );
  } catch {
    return serviceUnavailable();
  }
}
