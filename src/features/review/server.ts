import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { getUserRole } from "@/lib/user-role";

export const API_BASE_URL = process.env.BASE_URL;

export type ReviewApiPayload = {
  success?: boolean;
  message?: string;
  data?: unknown;
};

export function serviceUnavailable() {
  return NextResponse.json(
    { success: false, message: "The review service is unavailable." },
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
      { success: false, message: "Sign in to manage reviews." },
      { status: 401 }
    );
  }

  if (getUserRole(session.user.role) !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Only admins can manage reviews." },
      { status: 403 }
    );
  }

  return null;
}

/** Calls the Bechedaw review API and returns its JSON payload and status. */
export async function callReviewsApi(
  path: string,
  init?: RequestInit
): Promise<{ payload: ReviewApiPayload | null; status: number }> {
  const response = await fetch(`${API_BASE_URL}/api/v1/review${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  const payload = (await response
    .json()
    .catch(() => null)) as ReviewApiPayload | null;

  return { payload, status: response.status };
}

type ReviewRecord = {
  listingId?: unknown;
  [key: string]: unknown;
};

/**
 * Adds the reviewed listing's title to every review in the payload.
 * Best effort: reviews still render when the listings API is down.
 */
export async function withListingTitles(
  payload: ReviewApiPayload
): Promise<ReviewApiPayload> {
  if (!Array.isArray(payload.data)) return payload;

  const titles = await getListingTitles();

  return {
    ...payload,
    data: (payload.data as ReviewRecord[]).map((review) => ({
      ...review,
      listingTitle: titles.get(String(review.listingId)),
    })),
  };
}

async function getListingTitles(): Promise<Map<string, string>> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/listings`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) return new Map();

    const payload = (await response.json()) as
      | { data?: Array<{ _id?: string; title?: string }> }
      | Array<{ _id?: string; title?: string }>;
    const listings = Array.isArray(payload) ? payload : (payload.data ?? []);

    return new Map(
      listings
        .filter((listing) => listing?._id && listing?.title)
        .map((listing) => [String(listing._id), String(listing.title)])
    );
  } catch {
    return new Map();
  }
}
