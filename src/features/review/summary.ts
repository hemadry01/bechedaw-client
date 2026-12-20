import type { Review, StarRating } from "./types";

export type ReviewSummary = {
  count: number;
  average: number;
  /** Number of reviews for each star value. */
  distribution: Record<StarRating, number>;
};

/** Aggregates the average rating and per-star distribution. */
export function summarizeReviews(reviews: Review[]): ReviewSummary {
  const distribution: Record<StarRating, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };
  let total = 0;

  for (const review of reviews) {
    distribution[review.rating] += 1;
    total += review.rating;
  }

  return {
    count: reviews.length,
    average: reviews.length ? total / reviews.length : 0,
    distribution,
  };
}
