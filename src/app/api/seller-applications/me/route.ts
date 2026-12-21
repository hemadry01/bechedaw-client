import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";

const API_BASE_URL = process.env.BASE_URL;

function serviceUnavailable() {
  return NextResponse.json(
    { success: false, message: "The seller application service is unavailable." },
    { status: 502 }
  );
}

/**
 * Returns the signed-in user's seller applications.
 * The user id comes from the session, never from the request.
 */
export async function GET(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to view your seller application." },
      { status: 401 }
    );
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/seller-application/my-application?userId=${encodeURIComponent(session.user.id)}`,
      { headers: { Accept: "application/json" }, cache: "no-store" }
    );
    const payload: unknown = await response.json().catch(() => null);

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the seller application service.",
      },
      { status: response.status }
    );
  } catch {
    return serviceUnavailable();
  }
}
