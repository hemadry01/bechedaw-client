import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  callChatsApi,
  getSession,
  serviceUnavailable,
} from "@/features/chat/server";

const MAX_MESSAGE_LENGTH = 2000;
const MAX_SESSION_ID_LENGTH = 128;

type SendMessageBody = {
  message?: unknown;
  sessionId?: unknown;
};

/**
 * Sends a message to the customer-support assistant.
 * Signed-in users are identified by their session's user id; guests are
 * identified by the browser-generated `sessionId`. The backend requires one
 * of the two, so never send both.
 */
export async function POST(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const body = (await request.json().catch(() => null)) as
    | SendMessageBody
    | null;
  const message = typeof body?.message === "string" ? body.message.trim() : "";

  if (!message) {
    return NextResponse.json(
      { success: false, message: "Type a message to start chatting." },
      { status: 400 }
    );
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      {
        success: false,
        message: `Messages cannot exceed ${MAX_MESSAGE_LENGTH} characters.`,
      },
      { status: 400 }
    );
  }

  const session = await getSession(request);
  const userId = session?.user?.id;

  let sessionId: string | undefined;
  if (!userId) {
    const candidate =
      typeof body?.sessionId === "string" ? body.sessionId.trim() : "";

    if (!candidate || candidate.length > MAX_SESSION_ID_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid chat session is required. Refresh the page and try again.",
        },
        { status: 400 }
      );
    }

    sessionId = candidate;
  }

  try {
    const { payload, status } = await callChatsApi(
      userId ? { message, userId } : { message, sessionId }
    );

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the customer support service.",
      },
      { status }
    );
  } catch {
    return serviceUnavailable();
  }
}
