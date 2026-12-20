import { fetchReviewsByListing } from "./client";
import type { Review } from "./types";

export type ReviewsEntry = {
  status: "loading" | "ready" | "error";
  reviews: Review[];
};

const EMPTY_ENTRY: ReviewsEntry = { status: "loading", reviews: [] };
const entries = new Map<string, ReviewsEntry>();
const requests = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

/** Subscribes to review changes (used by `useSyncExternalStore`). */
export function subscribeReviews(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

/** Current reviews for a listing, as a stable snapshot. */
export function getReviewsEntry(listingId: string): ReviewsEntry {
  return entries.get(listingId) ?? EMPTY_ENTRY;
}

/** Snapshot used during server rendering and hydration. */
export function getReviewsServerEntry(): ReviewsEntry {
  return EMPTY_ENTRY;
}

/**
 * Fetches a listing's reviews once and shares the result with every
 * subscriber (cards and details sections showing the same listing).
 */
export function loadReviews(listingId: string) {
  if (entries.get(listingId)?.status === "ready" || requests.has(listingId)) {
    return;
  }

  entries.set(listingId, { status: "loading", reviews: [] });
  emit();

  const request = fetchReviewsByListing(listingId)
    .then((reviews) => {
      entries.set(listingId, { status: "ready", reviews });
    })
    .catch(() => {
      entries.set(listingId, { status: "error", reviews: [] });
    })
    .finally(() => {
      requests.delete(listingId);
      emit();
    });

  requests.set(listingId, request);
}

/**
 * Adds a just-created review to the cached summary so mounted cards update
 * without another request.
 */
export function recordCreatedReview(review: Review) {
  const entry = entries.get(review.listingId);

  if (!entry || entry.status !== "ready") return;

  entries.set(review.listingId, {
    status: "ready",
    reviews: [review, ...entry.reviews],
  });
  emit();
}
