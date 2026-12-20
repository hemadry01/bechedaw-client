import { MapPin } from "lucide-react";

import { cn } from "@/lib/utils";
import { ListingImage } from "./ListingImage";
import type { Listing } from "../types";

function formatPrice(price: number): string {
  return `৳${new Intl.NumberFormat("en-US").format(price)}`;
}

function ListingCard({
  listing,
  className,
}: {
  listing: Listing;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white transition-shadow duration-200 hover:shadow-[0_14px_40px_-20px_rgba(15,28,45,0.35)]",
        className
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f5f6f8]">
        <ListingImage src={listing.image} alt={listing.title} />
        {listing.condition ? (
          <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-ink capitalize shadow-sm">
            {listing.condition}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="text-base font-bold tracking-[-0.01em] text-brand">
          {formatPrice(listing.price)}
        </p>
        <h3 className="line-clamp-2 text-sm font-medium text-ink">
          {listing.title}
        </h3>
        {listing.location ? (
          <p className="mt-auto flex items-center gap-1 pt-1 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            {listing.location}
          </p>
        ) : null}
      </div>
    </article>
  );
}

export { ListingCard };
