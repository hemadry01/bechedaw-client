import type { ApiReview, Review, StarRating } from "./types";

const FALLBACK_DATE = new Date(0).toISOString();

/**
 * Normalizes a backend review.
 * Returns null for unrated or malformed rows (for example a review created
 * without a rating).
 */
export function toReview(api: ApiReview): Review | null {
  const rating = Math.round(Number(api.rating));

  if (
    !api._id ||
    !api.listingId ||
    !Number.isFinite(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return null;
  }

  const comment = api.comment?.trim();
  const reviewerName = api.reviewerName?.trim();

  return {
    id: api._id,
    listingId: api.listingId,
    listingTitle: api.listingTitle?.trim() || undefined,
    reviewerName: reviewerName || undefined,
    rating: rating as StarRating,
    comment: comment || undefined,
    hidden: api.hidden === true,
    createdAt: api.createdAt ?? FALLBACK_DATE,
    updatedAt: api.updatedAt,
  };
}

/** Returns a copy sorted newest first. */
export function sortReviews(reviews: Review[]): Review[] {
  return [...reviews].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
  );
}
