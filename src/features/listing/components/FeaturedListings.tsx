import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";

import { getFeaturedListings } from "../api";
import { ListingsGrid, ListingsGridSkeleton } from "./ListingsGrid";

const FEATURED_LISTINGS_LIMIT = 5;
const GRID_COLUMNS = "xl:grid-cols-5";

async function FeaturedListingsGrid() {
  const listings = await getFeaturedListings(FEATURED_LISTINGS_LIMIT).catch(
    () => null
  );

  return (
    <ListingsGrid
      listings={listings}
      className={GRID_COLUMNS}
      emptyTitle="No featured listings yet"
    />
  );
}

/** Featured listings section shown on the home page. */
function FeaturedListings() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 md:py-10">
      <section aria-labelledby="featured-listings-heading">
        <div className="flex items-center justify-between gap-4">
          <h1
            id="featured-listings-heading"
            className="text-xl font-bold tracking-[-0.025em] text-ink sm:text-2xl"
          >
            Featured Listings
          </h1>

          <Link
            href="/listings"
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-lg text-sm font-semibold text-brand transition-colors outline-none hover:text-brand-dark focus-visible:ring-3 focus-visible:ring-brand/25"
          >
            View All Listings
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-5">
          <Suspense
            fallback={
              <ListingsGridSkeleton
                count={FEATURED_LISTINGS_LIMIT}
                className={GRID_COLUMNS}
              />
            }
          >
            <FeaturedListingsGrid />
          </Suspense>
        </div>
      </section>
    </div>
  );
}

export { FeaturedListings };
