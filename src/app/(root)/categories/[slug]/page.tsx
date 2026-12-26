import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight, PackageSearch } from "lucide-react";

import { PaginationNav } from "@/components/PaginationNav";
import { getCategories, getCategoryBySlug } from "@/features/category/api";
import { CategorySidebar } from "@/features/category/components/CategorySidebar";
import { getListingsByCategory } from "@/features/listing/api";
import { ListingCard } from "@/features/listing/components/ListingCard";
import {
  LISTINGS_PAGE_SIZE,
  paginate,
  parsePageNumber,
  type ListingSearchParams,
} from "@/features/listing/filters";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<ListingSearchParams>;
};

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug).catch(() => null);

  return {
    title: category
      ? `${category.name} | Bechedaw.com`
      : "Categories | Bechedaw.com",
    description:
      category?.description ?? "Browse listings by category on Bechedaw.com.",
  };
}

function CategoryPageSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="h-4 w-56 rounded bg-slate-100" />

      <div className="mt-6 grid gap-8 lg:grid-cols-[232px_minmax(0,1fr)] lg:items-start">
        <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-white p-4">
          <div className="h-3 w-24 rounded bg-slate-100" />
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-9 rounded-lg bg-[#f5f6f8]" />
          ))}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-4 rounded-2xl bg-[#f5f6f8] p-6">
            <div className="size-14 shrink-0 rounded-xl bg-white" />
            <div className="w-full space-y-2.5">
              <div className="h-6 w-48 max-w-full rounded bg-white" />
              <div className="h-4 w-full max-w-xl rounded bg-white" />
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: LISTINGS_PAGE_SIZE }, (_, index) => (
              <div key={index} className="h-[290px] rounded-xl bg-[#f5f6f8]" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function UnavailableMessage() {
  return (
    <p className="rounded-xl bg-[#f5f6f8] px-4 py-6 text-sm text-muted-foreground">
      This category is unavailable right now. Please try again later.
    </p>
  );
}

async function CategoryContent({
  slug,
  requestedPage,
}: {
  slug: string;
  requestedPage: number;
}) {
  const categories = await getCategories().catch(() => undefined);

  if (categories === undefined) return <UnavailableMessage />;

  const category = categories.find((item) => item.slug === slug);

  if (!category) notFound();

  const listings = await getListingsByCategory(category.id).catch(() => null);
  const pageInfo = listings ? paginate(listings, requestedPage) : null;

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link
          href="/"
          className="rounded transition-colors outline-none hover:text-brand focus-visible:ring-3 focus-visible:ring-brand/25"
        >
          Home
        </Link>
        <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        <Link
          href="/categories"
          className="rounded transition-colors outline-none hover:text-brand focus-visible:ring-3 focus-visible:ring-brand/25"
        >
          Categories
        </Link>
        <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        <span aria-current="page" className="font-medium text-ink">
          {category.name}
        </span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[232px_minmax(0,1fr)] lg:items-start">
        <CategorySidebar categories={categories} activeSlug={category.slug} />

        <div className="min-w-0">
          <header className="flex flex-col gap-5 rounded-2xl bg-[#f5f6f8] p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span
                className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-white text-3xl shadow-sm"
                aria-hidden="true"
              >
                {category.icon}
              </span>
              <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-[-0.025em] text-ink sm:text-3xl">
                  {category.name}
                </h1>
                {category.description ? (
                  <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                    {category.description}
                  </p>
                ) : null}
              </div>
            </div>

            {listings ? (
              <span className="inline-flex shrink-0 items-center self-start rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-brand shadow-sm sm:self-auto">
                {listings.length}{" "}
                {listings.length === 1 ? "listing" : "listings"}
              </span>
            ) : null}
          </header>

          <section
            aria-labelledby="category-listings-heading"
            className="mt-8"
          >
            <div className="flex items-center justify-between gap-4">
              <h2
                id="category-listings-heading"
                className="text-xl font-bold tracking-[-0.025em] text-ink"
              >
                Listings
              </h2>
              <Link
                href="/categories"
                className="rounded-lg text-sm font-semibold text-brand transition-colors outline-none hover:text-brand-dark focus-visible:ring-3 focus-visible:ring-brand/25"
              >
                All categories
              </Link>
            </div>

            {listings === null ? (
              <p className="mt-4 rounded-xl bg-[#f5f6f8] px-4 py-6 text-sm text-muted-foreground">
                Listings are unavailable right now. Please try again later.
              </p>
            ) : !pageInfo || pageInfo.total === 0 ? (
              <div className="mt-4 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 px-4 py-12 text-center">
                <PackageSearch
                  className="size-8 text-slate-300"
                  aria-hidden="true"
                />
                <p className="text-sm font-semibold text-ink">No listings yet</p>
                <p className="text-sm text-muted-foreground">
                  There are no listings in {category.name} right now.
                </p>
              </div>
            ) : (
              <>
                <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {pageInfo.items.map((listing) => (
                    <li key={listing.id}>
                      <ListingCard listing={listing} />
                    </li>
                  ))}
                </ul>

                <PaginationNav
                  page={pageInfo.page}
                  totalPages={pageInfo.totalPages}
                  ariaLabel={`${category.name} listings pagination`}
                  buildHref={(page) =>
                    page > 1
                      ? `/categories/${category.slug}?page=${page}`
                      : `/categories/${category.slug}`
                  }
                />
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

async function CategoryContentLoader({
  params,
  searchParams,
}: CategoryPageProps) {
  const [{ slug }, queryParams] = await Promise.all([
    params,
    searchParams,
  ]);

  return (
    <CategoryContent
      slug={slug}
      requestedPage={parsePageNumber(queryParams.page)}
    />
  );
}

export default function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 md:py-10">
      <Suspense fallback={<CategoryPageSkeleton />}>
        <CategoryContentLoader params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
