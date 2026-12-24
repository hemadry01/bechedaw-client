import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";

export const API_BASE_URL = process.env.BASE_URL;

export type ChatApiPayload = {
  success?: boolean;
  message?: string;
  error?: string;
  data?: {
    reply?: string;
  };
};

export function serviceUnavailable() {
  return NextResponse.json(
    {
      success: false,
      message: "The customer support service is unavailable.",
    },
    { status: 502 }
  );
}

/** The signed-in session, or null when the visitor is a guest. */
export async function getSession(request: Request) {
  return auth.api.getSession({ headers: request.headers }).catch(() => null);
}

/**
 * Sends one message to the Bechedaw customer-support API
 * (`POST /api/v1/chats`) and returns its JSON payload and status.
 * The backend identifies the conversation by `userId` for signed-in users
 * and by `sessionId` for guests.
 */
export async function callChatsApi(
  body: { message: string; userId?: string; sessionId?: string },
  init?: RequestInit
): Promise<{ payload: ChatApiPayload | null; status: number }> {
  const response = await fetch(`${API_BASE_URL}/api/v1/chats`, {
    method: "POST",
    ...init,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...init?.headers,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const payload = (await response.json().catch(() => null)) as
    | ChatApiPayload
    | null;

  return { payload, status: response.status };
}
