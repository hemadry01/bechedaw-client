import { NextResponse, type NextRequest } from "next/server";

import { auth } from "@/lib/auth";

const API_BASE_URL = process.env.BASE_URL;

type CreateReviewBody = {
  listingId?: unknown;
  rating?: unknown;
  comment?: unknown;
};

function serviceUnavailable() {
  return NextResponse.json(
    { success: false, message: "The review service is unavailable." },
    { status: 502 }
  );
}

/** Returns a listing's reviews from the backend review API. */
export async function GET(request: NextRequest) {
  if (!API_BASE_URL) return serviceUnavailable();

  const listingId = request.nextUrl.searchParams.get("listingId");

  if (!listingId) {
    return NextResponse.json(
      { success: false, message: "listingId is required." },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/review/listing/${encodeURIComponent(listingId)}`,
      { headers: { Accept: "application/json" }, cache: "no-store" }
    );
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
