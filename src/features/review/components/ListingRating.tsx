"use client";

import * as React from "react";

import { summarizeReviews } from "../summary";
import {
  getReviewsEntry,
  getReviewsServerEntry,
  loadReviews,
  subscribeReviews,
} from "../store";
import { RatingStars } from "./RatingStars";

/**
 * Compact rating and review count for a listing card.
 * Reviews come from the backend review API and are shared between cards
 * showing the same listing.
 */
function ListingRating({ listingId }: { listingId: string }) {
  const entry = React.useSyncExternalStore(
    subscribeReviews,
    () => getReviewsEntry(listingId),
    getReviewsServerEntry
  );

  React.useEffect(() => {
    loadReviews(listingId);
  }, [listingId]);

  const summary = React.useMemo(
    () => summarizeReviews(entry.reviews),
    [entry.reviews]
  );

  if (entry.status === "loading") {
    return (
      <span
        aria-hidden="true"
        className="inline-block h-3.5 w-24 animate-pulse rounded bg-slate-200"
      />
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <RatingStars value={summary.average} starClassName="size-3.5" />
      {summary.count > 0 ? (
        <span className="font-medium text-ink">
          {summary.average.toFixed(1)}
          <span className="ml-0.5 font-normal text-muted-foreground">
            ({summary.count})
          </span>
        </span>
      ) : (
        <span>No reviews</span>
      )}
    </span>
  );
}

export { ListingRating };
