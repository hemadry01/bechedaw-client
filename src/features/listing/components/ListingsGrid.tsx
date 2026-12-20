import { PackageSearch } from "lucide-react";

import { cn } from "@/lib/utils";
import { ListingCard } from "./ListingCard";
import type { Listing } from "../types";

const GRID_BASE = "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3";

/**
 * Renders a listing card grid, an empty state, or an "unavailable" message
 * when the API request failed (`listings === null`).
 */
function ListingsGrid({
  listings,
  className,
  emptyTitle = "No listings yet",
  emptyDescription = "Check back soon for new items from our community.",
}: {
  listings: Listing[] | null;
  /** Extra grid classes, e.g. column counts for a specific page. */
  className?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (listings === null) {
    return (
      <p className="rounded-xl bg-[#f5f6f8] px-4 py-6 text-sm text-muted-foreground">
        Listings are unavailable right now. Please try again later.
      </p>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 px-4 py-12 text-center">
        <PackageSearch className="size-8 text-slate-300" aria-hidden="true" />
        <p className="text-sm font-semibold text-ink">{emptyTitle}</p>
        <p className="text-sm text-muted-foreground">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <ul className={cn(GRID_BASE, className)}>
      {listings.map((listing) => (
        <li key={listing.id}>
          <ListingCard listing={listing} />
        </li>
      ))}
    </ul>
  );
}

/** Placeholder cards shown while listings stream in. */
function ListingsGridSkeleton({
  count = 6,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse", GRID_BASE, className)}
    >
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="h-[290px] rounded-xl bg-[#f5f6f8]" />
      ))}
    </div>
  );
}

export { ListingsGrid, ListingsGridSkeleton };
