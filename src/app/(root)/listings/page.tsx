import type { Metadata } from "next";
import { Suspense } from "react";

import { getCategories } from "@/features/category/api";
import { getFilteredListings, getListings } from "@/features/listing/api";
import { ListingsBanner } from "@/features/listing/components/ListingsBanner";
import { ListingsFilters } from "@/features/listing/components/ListingsFilters";
import {
  ListingsGrid,
  ListingsGridSkeleton,
} from "@/features/listing/components/ListingsGrid";
import { ListingsSort } from "@/features/listing/components/ListingsSort";
import { PaginationNav } from "@/components/PaginationNav";
import {
  LISTINGS_PAGE_SIZE,
  hasActiveFilters,
  paginate,
  parseListingFilters,
  parsePageNumber,
  toListingQueryString,
  toListingsHref,
  type ListingSearchParams,
} from "@/features/listing/filters";

export const metadata: Metadata = {
  title: "Listings | Bechedaw.com",
  description: "Browse second-hand listings from sellers on Bechedaw.com.",
};

const GRID_COLUMNS = "xl:grid-cols-3";

async function BrowseListings({
  searchParams,
}: {
  searchParams: Promise<ListingSearchParams>;
}) {
  const params = await searchParams;
  const filters = parseListingFilters(params);
  const requestedPage = parsePageNumber(params.page);

  const [listings, categories, visibleListings] = await Promise.all([
    getListings().catch(() => null),
    getCategories().catch(() => []),
    getFilteredListings(filters).catch(() => null),
  ]);

  const pageInfo = visibleListings
    ? paginate(visibleListings, requestedPage)
    : null;

  const locations = listings
    ? [
        ...new Set(
          listings
            .map((listing) => listing.location)
            .filter((location): location is string => Boolean(location))
        ),
      ].sort()
    : [];

  const isFiltered = hasActiveFilters(filters);

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
      <aside aria-label="Filter listings" className="lg:sticky lg:top-24">
        <ListingsFilters
          key={toListingQueryString(filters)}
          categories={categories}
          locations={locations}
          initial={filters}
        />
      </aside>

      <section aria-labelledby="all-listings-heading" className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="all-listings-heading"
              className="text-xl font-bold tracking-[-0.025em] text-ink sm:text-2xl"
            >
              {filters.q ? `Results for “${filters.q}”` : "All Listings"}
            </h2>
            {pageInfo ? (
              <p className="mt-1 text-sm text-muted-foreground">
                {pageInfo.total === 0
                  ? "0 listings found"
                  : `Showing ${pageInfo.startIndex}–${pageInfo.endIndex} of ${pageInfo.total} ${pageInfo.total === 1 ? "listing" : "listings"}`}
              </p>
            ) : null}
          </div>

          <ListingsSort initial={filters} />
        </div>

        <div className="mt-5">
          <ListingsGrid
            listings={pageInfo ? pageInfo.items : visibleListings}
            className={GRID_COLUMNS}
            emptyTitle={
              isFiltered
                ? filters.q
                  ? "No listings match your search"
                  : "No listings match your filters"
                : undefined
            }
            emptyDescription={
              isFiltered
                ? filters.q
                  ? `Nothing was found for “${filters.q}”. Try a different keyword or clear the filters.`
                  : "Try a different category, price range, condition, or location."
                : undefined
            }
          />

          {pageInfo ? (
            <PaginationNav
              page={pageInfo.page}
              totalPages={pageInfo.totalPages}
              ariaLabel="Listings pagination"
              buildHref={(page) => toListingsHref(filters, page)}
            />
          ) : null}
        </div>
      </section>
    </div>
  );
}

function BrowseListingsFallback() {
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
      <div className="h-[430px] animate-pulse rounded-2xl bg-[#f5f6f8]" />
      <div className="min-w-0">
        <div className="h-7 w-40 animate-pulse rounded-md bg-[#f5f6f8]" />
        <div className="mt-5">
          <ListingsGridSkeleton
            count={LISTINGS_PAGE_SIZE}
            className={GRID_COLUMNS}
          />
        </div>
      </div>
    </div>
  );
}

export default function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<ListingSearchParams>;
}) {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pb-8 sm:px-6 md:pb-10">
      <ListingsBanner />

      <Suspense fallback={<BrowseListingsFallback />}>
        <BrowseListings searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
