import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight } from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { getCategories } from "@/features/category/api";
import { getListingById } from "@/features/listing/api";
import { ListingActions } from "@/features/listing/components/ListingActions";
import { ListingGallery } from "@/features/listing/components/ListingGallery";
import { ListingViewTracker } from "@/features/listing/components/ListingViewTracker";
import { getReviewsByListing } from "@/features/review/api";
import { ListingReviews } from "@/features/review/components/ListingReviews";

type ListingDetailsPageProps = {
  params: Promise<{ id: string }>;
};

function formatPrice(price: number): string {
  return `৳ ${new Intl.NumberFormat("en-US").format(price)}`;
}

export async function generateMetadata({
  params,
}: ListingDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const listing = await getListingById(id).catch(() => null);

  return {
    title: listing ? `${listing.title} | Bechedaw.com` : "Listing | Bechedaw.com",
    description:
      listing?.description ?? "View listing details on Bechedaw.com.",
  };
}

function ListingDetailsSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="h-4 w-52 rounded bg-slate-100" />

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
        <div>
          <div className="aspect-[10/9] rounded-2xl bg-[#f5f6f8]" />
          <div className="mt-4 grid grid-cols-3 gap-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="h-20 rounded-xl bg-[#f5f6f8]" />
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="h-3 w-28 rounded bg-slate-100" />
          <div className="h-9 w-3/4 rounded bg-slate-100" />
          <div className="h-8 w-40 rounded bg-slate-100" />
          <div className="h-px w-full bg-slate-100" />
          <div className="h-5 w-36 rounded bg-slate-100" />
          <div className="h-4 w-full rounded bg-slate-100" />
          <div className="h-4 w-5/6 rounded bg-slate-100" />
          <div className="h-4 w-32 rounded bg-slate-100" />
          <div className="h-11 w-full rounded-lg bg-[#f5f6f8]" />
        </div>
      </div>
    </div>
  );
}

function UnavailableMessage() {
  return (
    <p className="rounded-xl bg-[#f5f6f8] px-4 py-6 text-sm text-muted-foreground">
      This listing is unavailable right now. Please try again later.
    </p>
  );
}

async function ListingDetails({ id }: { id: string }) {
  const [listing, categories, reviews] = await Promise.all([
    getListingById(id).catch(() => undefined),
    getCategories().catch(() => []),
    getReviewsByListing(id),
  ]);

  if (listing === null) notFound();
  if (listing === undefined) return <UnavailableMessage />;

  const category = categories.find((item) => item.id === listing.categoryId);

  return (
    <>
      <ListingViewTracker listingId={listing.id} />

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link
          href="/listings"
          className="rounded transition-colors outline-none hover:text-brand focus-visible:ring-3 focus-visible:ring-brand/25"
        >
          Browse
        </Link>
        <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        {category ? (
          <Link
            href={`/categories/${category.slug}`}
            className="rounded transition-colors outline-none hover:text-brand focus-visible:ring-3 focus-visible:ring-brand/25"
          >
            {category.name}
          </Link>
        ) : (
          <span>Listings</span>
        )}
        <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        <span aria-current="page" className="font-medium text-ink">
          Product details
        </span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
        <ListingGallery
          images={listing.images}
          title={listing.title}
          condition={listing.condition}
        />

        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
            {listing.title}
          </h1>

          <p className="mt-4 text-3xl font-bold tracking-[-0.02em] text-brand">
            {formatPrice(listing.price)}
          </p>

          <Separator className="my-6" />

          <h2 className="text-lg font-bold text-ink">Product details</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            {listing.description?.trim() ||
              "No description has been provided for this listing."}
          </p>

          <dl className="mt-6 space-y-5 text-sm">
            <div>
              <dt className="font-semibold text-ink">Seller</dt>
              <dd className="mt-1 text-muted-foreground">Bechedaw seller</dd>
            </div>
            {listing.location ? (
              <div>
                <dt className="font-semibold text-ink">Location</dt>
                <dd className="mt-1 text-muted-foreground">
                  {listing.location}
                </dd>
              </div>
            ) : null}
          </dl>

          <ListingActions
            listingId={listing.id}
            title={listing.title}
            price={listing.price}
          />
        </div>
      </div>

      <ListingReviews
        key={listing.id}
        listingId={listing.id}
        initialReviews={reviews}
      />
    </>
  );
}

export default function ListingDetailsPage({
  params,
}: ListingDetailsPageProps) {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 md:py-8">
      <Suspense fallback={<ListingDetailsSkeleton />}>
        {params.then(({ id }) => (
          <ListingDetails id={id} />
        ))}
      </Suspense>
    </div>
  );
}
