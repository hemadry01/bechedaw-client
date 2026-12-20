import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { STATIC_LISTINGS } from "../data";
import { ListingCard } from "./ListingCard";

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

        <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {STATIC_LISTINGS.map((listing) => (
            <li key={listing.id}>
              <ListingCard listing={listing} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export { FeaturedListings };
