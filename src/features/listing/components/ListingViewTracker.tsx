"use client";

import * as React from "react";

/**
 * How long a listing stays "already viewed" in this browser.
 * Refreshes, back/forward navigation, and extra tabs inside the window do not
 * inflate the counter.
 */
const VIEW_WINDOW_MS = 30 * 60 * 1000;

function storageKey(listingId: string): string {
  return `bechedaw:listing-viewed:${listingId}`;
}

function wasViewedRecently(listingId: string): boolean {
  try {
    const lastViewedAt = Number(
      window.localStorage.getItem(storageKey(listingId))
    );

    return (
      Number.isFinite(lastViewedAt) &&
      lastViewedAt > 0 &&
      Date.now() - lastViewedAt < VIEW_WINDOW_MS
    );
  } catch {
    return false;
  }
}

function markViewed(listingId: string) {
  try {
    window.localStorage.setItem(storageKey(listingId), String(Date.now()));
  } catch {
    // View tracking still works when storage is unavailable.
  }
}

/**
 * Records one view after the listing details page has loaded in a browser.
 * Server renders, prefetches, and non-JS crawlers never count as views.
 */
function ListingViewTracker({ listingId }: { listingId: string }) {
  React.useEffect(() => {
    if (wasViewedRecently(listingId)) return;

    // Mark before the request so React's double-invoked effects in
    // development cannot record the same view twice.
    markViewed(listingId);

    void fetch(`/api/listings/${encodeURIComponent(listingId)}/view`, {
      method: "POST",
    }).catch(() => {
      // View tracking is best-effort and must never affect the page.
    });
  }, [listingId]);

  return null;
}

export { ListingViewTracker };
