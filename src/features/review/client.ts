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
