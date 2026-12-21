import { NextResponse, type NextRequest } from "next/server";

import { auth } from "@/lib/auth";
import {
  API_BASE_URL,
  callReviewsApi,
  requireAdmin,
  serviceUnavailable,
  withListingTitles,
} from "@/features/review/server";

type CreateReviewBody = {
  listingId?: unknown;
  rating?: unknown;
  comment?: unknown;
};

/**
 * Returns reviews from the backend review API.
 * With `?listingId=` it returns that listing's public reviews; without it,
 * the admin review list (with listing titles) is returned.
 */
export async function GET(request: NextRequest) {
  if (!API_BASE_URL) return serviceUnavailable();

  const listingId = request.nextUrl.searchParams.get("listingId");

  if (!listingId) {
    const denied = await requireAdmin(request);
    if (denied) return denied;

    try {
      const { payload, status } = await callReviewsApi("");

      return NextResponse.json(
        payload
          ? await withListingTitles(payload)
          : {
              success: false,
              message: "Unexpected response from the review service.",
            },
        { status }
      );
    } catch {
      return serviceUnavailable();
    }
  }

  try {
    const { payload, status } = await callReviewsApi(
      `/listing/${encodeURIComponent(listingId)}`
    );

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the review service.",
      },
      { status }
    );
  } catch {
    return serviceUnavailable();
  }
}

/**
 * Creates a review for the signed-in user.
 * The reviewer id comes from the session, never from the request body.
 */
export async function POST(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to write a review." },
      { status: 401 }
    );
  }

  const body = (await request.json().catch(() => null)) as
    | CreateReviewBody
    | null;
  const listingId =
    typeof body?.listingId === "string" ? body.listingId.trim() : "";
  const rating = Number(body?.rating);
  const comment = typeof body?.comment === "string" ? body.comment.trim() : "";

  if (
    !listingId ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "A listing and a 1-5 star rating are required.",
      },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/review`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        listingId,
        rating,
        comment,
        reviewerId: session.user.id,
      }),
    });
    const payload: unknown = await response.json().catch(() => null);

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the review service.",
      },
      { status: response.status }
    );
  } catch {
    return serviceUnavailable();
  }
}
