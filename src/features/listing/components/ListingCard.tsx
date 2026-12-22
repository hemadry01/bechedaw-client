import Link from "next/link";
import { ArrowRight, Eye, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ListingRating } from "@/features/review/components/ListingRating";
import { cn } from "@/lib/utils";
import { ListingFavoriteButton } from "./ListingFavoriteButton";
import { ListingImage } from "./ListingImage";
import type { Listing } from "../types";

function formatPrice(price: number): string {
  return `৳ ${new Intl.NumberFormat("en-US").format(price)}`;
}

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

function ListingCard({
  listing,
  href,
  className,
}: {
  listing: Listing;
  /** Destination for "View Details". Defaults to the listing's own page. */
  href?: string;
  className?: string;
}) {
  const detailsHref = href ?? `/listings/${listing.id}`;

  return (
    <Card
      className={cn(
        "group h-full gap-0 overflow-hidden rounded-xl bg-white py-0 text-sm ring-slate-200/80 transition-shadow duration-200 hover:shadow-[0_14px_40px_-20px_rgba(15,28,45,0.35)]",
        className
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f5f6f8]">
        <ListingImage src={listing.image} alt={listing.title} />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {listing.condition ? (
            <Badge className="h-auto bg-brand px-2.5 py-1 text-[11px] font-semibold text-brand-foreground capitalize shadow-sm">
              {listing.condition}
            </Badge>
          ) : (
            <span />
          )}

          <ListingFavoriteButton
            listingId={listing.id}
            title={listing.title}
          />
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="line-clamp-2 text-sm font-bold tracking-[-0.01em] text-ink">
          {listing.title}
        </h3>

        <p className="text-lg font-bold tracking-[-0.01em] text-brand">
          {formatPrice(listing.price)}
        </p>

        {listing.location ? (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            {listing.location}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Eye className="size-3.5 shrink-0" aria-hidden="true" />
            {NUMBER_FORMAT.format(listing.views ?? 0)}{" "}
            {listing.views === 1 ? "view" : "views"}
          </span>

          <ListingRating listingId={listing.id} />
        </div>

        <Button
          render={
            <Link
              href={detailsHref}
              aria-label={`View details for ${listing.title}`}
            />
          }
          variant="outline"
          className="mt-auto h-9 w-full rounded-lg border-brand/40 text-sm font-semibold text-brand shadow-none hover:border-brand hover:bg-brand-soft hover:text-brand"
        >
          View Details
          <ArrowRight
            className="transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Button>
      </CardContent>
    </Card>
  );
}

export { ListingCard };
