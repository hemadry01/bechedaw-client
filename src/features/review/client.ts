import { sortReviews, toReview } from "./mappers";
import type { ApiReview, Review, StarRating } from "./types";

type ReviewsPayload = {
  message?: string;
  data?: ApiReview | ApiReview[];
};

export type CreateReviewInput = {
  listingId: string;
  rating: StarRating;
  comment: string;
};

async function readPayload(response: Response): Promise<ReviewsPayload | null> {
  return response.json().catch(() => null);
}

function toReviewList(payload: ReviewsPayload | null): Review[] {
  const items = Array.isArray(payload?.data)
    ? payload.data
    : payload?.data
      ? [payload.data]
      : [];

  return sortReviews(
    items.map(toReview).filter((review): review is Review => review !== null)
  );
}

/** Loads a listing's reviews through the app's review route. */
export async function fetchReviewsByListing(
  listingId: string
): Promise<Review[]> {
  const response = await fetch(
    `/api/reviews?listingId=${encodeURIComponent(listingId)}`,
    { headers: { Accept: "application/json" } }
  );
  const payload = await readPayload(response);

  if (!response.ok) {
    throw new Error(payload?.message ?? "Reviews could not be loaded.");
  }

  return toReviewList(payload);
}

/** Loads the signed-in user's reviews through the app's review route. */
export async function fetchMyReviews(): Promise<Review[]> {
  const response = await fetch("/api/reviews/my-reviews", {
    headers: { Accept: "application/json" },
  });
  const payload = await readPayload(response);

  if (!response.ok) {
    throw new Error(payload?.message ?? "Your reviews could not be loaded.");
  }

  return toReviewList(payload);
}

/** Submits a review for the signed-in user. */
export async function createReview({
  listingId,
  rating,
  comment,
}: CreateReviewInput): Promise<Review> {
  const response = await fetch("/api/reviews", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ listingId, rating, comment }),
  });
  const payload = await readPayload(response);
  const review = toReviewList(payload)[0];

  if (!response.ok || !review) {
    throw new Error(
      payload?.message ?? "Your review could not be submitted."
    );
  }

  return review;
}

const NETWORK_ERROR = "Unable to reach the review service. Please try again.";

/** Admin: loads every review, including the reviewed listing's title. */
export async function fetchAllReviews(): Promise<{
  reviews: Review[];
  error?: string;
}> {
  try {
    const response = await fetch("/api/reviews", {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const payload = await readPayload(response);

    if (!response.ok) {
      return {
        reviews: [],
        error: payload?.message ?? "Reviews could not be loaded.",
      };
    }

    return { reviews: toReviewList(payload) };
  } catch {
    return { reviews: [], error: NETWORK_ERROR };
  }
}

export type UpdateReviewInput = {
  rating: StarRating;
  comment: string;
};

/** Admin: updates a review's rating or comment. */
export async function updateReview(
  id: string,
  { rating, comment }: UpdateReviewInput
): Promise<{ error?: string }> {
  return mutate(`/api/reviews/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ rating, comment }),
  });
}

/** Admin: hides a review from listing pages, or restores it. */
export async function setReviewHidden(
  id: string,
  hidden: boolean
): Promise<{ error?: string }> {
  return mutate(`/api/reviews/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ hidden }),
  });
}

/** Admin: deletes a review. */
export async function deleteReview(id: string): Promise<{ error?: string }> {
  return mutate(`/api/reviews/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

async function mutate(
  url: string,
  init: { method: string; body?: string }
): Promise<{ error?: string }> {
  try {
    const response = await fetch(url, {
      method: init.method,
      headers: init.body ? { "Content-Type": "application/json" } : undefined,
      body: init.body,
    });
    const payload = await readPayload(response);

    if (!response.ok) {
      return {
        error: payload?.message ?? "The review could not be updated.",
      };
    }

    return {};
  } catch {
    return { error: NETWORK_ERROR };
  }
}
