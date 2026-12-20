import { sortReviews, toReview } from "./mappers";
import type { ApiReview, Review } from "./types";

const API_BASE_URL = process.env.BASE_URL;

type ReviewsResponse = {
  data?: unknown;
};

/**
 * Fetches a listing's reviews on the server.
 *
 * Returns an empty list when the review service is unavailable so the
 * details page still renders.
 */
export async function getReviewsByListing(
  listingId: string
): Promise<Review[]> {
  if (!API_BASE_URL) return [];

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/review/listing/${encodeURIComponent(listingId)}`,
      { headers: { Accept: "application/json" } }
    );

    if (!response.ok) return [];

    const payload: ReviewsResponse = await response.json();
    const reviews = Array.isArray(payload.data)
      ? (payload.data as ApiReview[])
      : [];

    return sortReviews(
      reviews
        .map(toReview)
        .filter((review): review is Review => review !== null)
    );
  } catch {
    return [];
  }
}
