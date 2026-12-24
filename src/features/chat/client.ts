import type { ChatApiPayload } from "./types";

const NETWORK_ERROR =
  "Unable to reach customer support. Check your connection and try again.";
const FALLBACK_ERROR =
  "Customer support could not answer right now. Please try again.";

/**
 * The backend sometimes wraps upstream provider failures as a JSON string in
 * its `error` field. Pull out the readable provider message when possible so
 * the chat shows a useful sentence instead of raw JSON.
 */
function getFriendlyError(detail?: string): string {
  if (!detail) return FALLBACK_ERROR;

  if (detail.startsWith("{")) {
    try {
      const parsed = JSON.parse(detail) as {
        error?: { message?: unknown } | string;
      };
      const upstream =
        typeof parsed.error === "string"
          ? parsed.error
          : typeof parsed.error?.message === "string"
            ? parsed.error.message
            : "";
      if (upstream.trim()) return upstream.trim();
    } catch {
      // Not JSON - fall through and show the original detail.
    }
  }

  return detail;
}

/**
 * Sends one message to the customer-support assistant through the app's
 * `/api/chats` proxy route. Signed-in users are identified server-side by
 * their session; guests are identified by `sessionId`.
 */
export async function sendSupportMessage(input: {
  message: string;
  sessionId?: string;
}): Promise<{ reply?: string; error?: string }> {
  try {
    const response = await fetch("/api/chats", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });
    const payload = (await response
      .json()
      .catch(() => null)) as ChatApiPayload | null;

    if (!response.ok || payload?.success === false) {
      const rawDetail =
        typeof payload?.error === "string" && payload.error.trim()
          ? payload.error.trim()
          : payload?.message?.trim();

      return { error: getFriendlyError(rawDetail) };
    }

    const reply =
      typeof payload?.data?.reply === "string" ? payload.data.reply.trim() : "";

    if (!reply) {
      return {
        error: "The support assistant returned an empty reply. Please try again.",
      };
    }

    return { reply };
  } catch {
    return { error: NETWORK_ERROR };
  }
}
