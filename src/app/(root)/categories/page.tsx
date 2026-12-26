import type { Metadata } from "next";
import { Suspense } from "react";

import { PaginationNav } from "@/components/PaginationNav";
import { getCategories } from "@/features/category/api";
import { CategorySidebar } from "@/features/category/components/CategorySidebar";
import { getListings } from "@/features/listing/api";
import {
  ListingsGrid,
  ListingsGridSkeleton,
} from "@/features/listing/components/ListingsGrid";
import {
  LISTINGS_PAGE_SIZE,
  paginate,
  parsePageNumber,
  type ListingSearchParams,
} from "@/features/listing/filters";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Categories | Bechedaw.com",
  description: "Browse all listings and categories on Bechedaw.com.",
};

function CategoriesPageSkeleton() {
  return (
    <div
      className="grid gap-8 lg:grid-cols-[232px_minmax(0,1fr)] lg:items-start"
      aria-hidden="true"
    >
      <div className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-4">
        <div className="h-3 w-24 rounded bg-slate-100" />
        <div className="mt-3 space-y-2">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-9 rounded-lg bg-[#f5f6f8]" />
          ))}
        </div>
      </div>

      <div className="min-w-0 animate-pulse">
        <div className="h-7 w-40 rounded bg-slate-100" />
        <div className="mt-5">
          <ListingsGridSkeleton count={LISTINGS_PAGE_SIZE} />
        </div>
      </div>
    </div>
  );
}

async function CategoriesBrowser({
  requestedPage,
}: {
  requestedPage: number;
}) {
  const [categories, listings] = await Promise.all([
    getCategories().catch(() => null),
    getListings().catch(() => null),
  ]);

  const pageInfo = listings ? paginate(listings, requestedPage) : null;
  const hasCategories = Boolean(categories?.length);

  return (
    <div
      className={cn(
        "grid gap-8",
        hasCategories && "lg:grid-cols-[232px_minmax(0,1fr)] lg:items-start"
      )}
    >
      {categories?.length ? <CategorySidebar categories={categories} /> : null}

      <div className="min-w-0">
        <section aria-labelledby="all-listings-heading">
          <div className="flex items-center justify-between gap-4">
            <h1
              id="all-listings-heading"
              className="text-xl font-bold tracking-[-0.025em] text-ink sm:text-2xl"
            >
              All Listings
            </h1>
            {listings ? (
              <span className="shrink-0 rounded-full bg-[#f5f6f8] px-3 py-1 text-xs font-semibold text-muted-foreground">
                {listings.length}{" "}
                {listings.length === 1 ? "listing" : "listings"}
              </span>
            ) : null}
          </div>

          <div className="mt-5">
            <ListingsGrid
              listings={pageInfo ? pageInfo.items : listings}
            />

            {pageInfo ? (
              <PaginationNav
                page={pageInfo.page}
                totalPages={pageInfo.totalPages}
                ariaLabel="Categories listings pagination"
                buildHref={(page) =>
                  page > 1 ? `/categories?page=${page}` : "/categories"
                }
              />
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}

async function CategoriesPageContent({
  searchParams,
}: {
  searchParams: Promise<ListingSearchParams>;
}) {
  const params = await searchParams;

  return <CategoriesBrowser requestedPage={parsePageNumber(params.page)} />;
}

export default function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<ListingSearchParams>;
}) {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 md:py-10">
      <Suspense fallback={<CategoriesPageSkeleton />}>
        <CategoriesPageContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
