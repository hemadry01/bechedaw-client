import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { getUserRole } from "@/lib/user-role";

export const API_BASE_URL = process.env.BASE_URL;

export type ListingApiPayload = {
  success?: boolean;
  message?: string;
  data?: unknown;
};

export function serviceUnavailable() {
  return NextResponse.json(
    { success: false, message: "The marketplace service is unavailable." },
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
      { success: false, message: "Sign in to manage listings." },
      { status: 401 }
    );
  }

  if (getUserRole(session.user.role) !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Only admins can manage listings." },
      { status: 403 }
    );
  }

  return null;
}

/** Calls the Bechedaw listings API and returns its JSON payload and status. */
export async function callListingsApi(
  path: string,
  init?: RequestInit
): Promise<{ payload: ListingApiPayload | null; status: number }> {
  const response = await fetch(`${API_BASE_URL}/api/v1/listings${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  const payload = (await response
    .json()
    .catch(() => null)) as ListingApiPayload | null;

  return { payload, status: response.status };
}
