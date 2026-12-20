import type { Metadata } from "next";
import { Suspense } from "react";

import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { getListings } from "@/features/listing/api";
import { ListingsBanner } from "@/features/listing/components/ListingsBanner";
import {
  ListingsGrid,
  ListingsGridSkeleton,
} from "@/features/listing/components/ListingsGrid";

export const metadata: Metadata = {
  title: "Listings | Bechedaw.com",
  description: "Browse second-hand listings from sellers on Bechedaw.com.",
};

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
] as const;

const GRID_COLUMNS = "xl:grid-cols-5";

async function AllListings() {
  const listings = await getListings().catch(() => null);

  return <ListingsGrid listings={listings} className={GRID_COLUMNS} />;
}

export default function ListingsPage() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pb-8 sm:px-6 md:pb-10">
      <ListingsBanner />

      <section aria-labelledby="all-listings-heading" className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="all-listings-heading"
            className="text-xl font-bold tracking-[-0.025em] text-ink sm:text-2xl"
          >
            All Listings
          </h2>

          {/* TODO: wire sorting to the backend query once the API supports it. */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="listing-sort"
              className="text-sm font-medium text-ink"
            >
              Sort by:
            </label>
            <NativeSelect
              id="listing-sort"
              name="sort"
              defaultValue="newest"
              className="w-[170px] [&>select]:h-10 [&>select]:rounded-xl [&>select]:border-slate-200 [&>select]:bg-white [&>select]:pr-9 [&>select]:pl-3.5 [&>select]:text-sm [&>select]:font-medium [&>select]:text-ink [&>select]:shadow-[0_1px_2px_rgba(15,28,45,0.04)] [&>svg]:right-3 [&>svg]:text-ink"
            >
              {SORT_OPTIONS.map((option) => (
                <NativeSelectOption key={option.value} value={option.value}>
                  {option.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        </div>

        <div className="mt-5">
          <Suspense
            fallback={<ListingsGridSkeleton count={10} className={GRID_COLUMNS} />}
          >
            <AllListings />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
