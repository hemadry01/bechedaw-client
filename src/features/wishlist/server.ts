import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";

export const API_BASE_URL = process.env.BASE_URL;

export type WishlistApiPayload = {
  success?: boolean;
  message?: string;
  data?: unknown;
};

export function serviceUnavailable() {
  return NextResponse.json(
    { success: false, message: "The wishlist service is unavailable." },
    { status: 502 }
  );
}

/** The signed-in session, or null when the visitor is a guest. */
export async function getSession(request: Request) {
  return auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);
}

export function unauthorized() {
  return NextResponse.json(
    { success: false, message: "Sign in to manage your wishlist." },
    { status: 401 }
  );
}

/**
 * Calls the Bechedaw wishlist API and returns its JSON payload and status.
 * The backend trusts a `userId` parameter, so callers must always pass the
 * id from the session here - never one from the browser.
 */
export async function callWishlistApi(
  path: string,
  init?: RequestInit
): Promise<{ payload: WishlistApiPayload | null; status: number }> {
  const response = await fetch(`${API_BASE_URL}/api/v1/wishlist${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  const payload = (await response
    .json()
    .catch(() => null)) as WishlistApiPayload | null;

  return { payload, status: response.status };
}
