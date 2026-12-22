import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";

export const API_BASE_URL = process.env.BASE_URL;

export type UserApiPayload = {
  success?: boolean;
  message?: string;
  data?: unknown;
};

export function serviceUnavailable() {
  return NextResponse.json(
    { success: false, message: "The user service is unavailable." },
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
    { success: false, message: "Sign in to manage your profile." },
    { status: 401 }
  );
}

/**
 * Calls the Bechedaw user API and returns its JSON payload and status.
 * The backend does not check ownership, so callers must only ever pass the
 * signed-in user's own id here.
 */
export async function callUsersApi(
  path: string,
  init?: RequestInit
): Promise<{ payload: UserApiPayload | null; status: number }> {
  const response = await fetch(`${API_BASE_URL}/api/v1/users${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  const payload = (await response
    .json()
    .catch(() => null)) as UserApiPayload | null;

  return { payload, status: response.status };
}
