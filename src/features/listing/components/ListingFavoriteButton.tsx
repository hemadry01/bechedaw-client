"use client";

import { Heart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useWishlistToggle } from "@/features/wishlist/hooks/use-wishlist-toggle";
import { cn } from "@/lib/utils";

/** Toggles the listing in the signed-in user's wishlist. */
function ListingFavoriteButton({
  listingId,
  title,
}: {
  listingId: string;
  title: string;
}) {
  const { saved, isBusy, toggle } = useWishlistToggle(listingId);

  return (
    <Button
      type="button"
      variant="secondary"
      size="icon-sm"
      aria-pressed={saved}
      aria-label={
        saved
          ? `Remove ${title} from wishlist`
          : `Add ${title} to wishlist`
      }
      disabled={isBusy}
      onClick={() => void toggle()}
      className="rounded-full border border-slate-200/80 bg-white/95 text-ink shadow-sm hover:bg-white hover:text-brand"
    >
      <Heart
        className={cn(
          "transition-colors",
          saved && "fill-brand text-brand"
        )}
        aria-hidden="true"
      />
    </Button>
  );
}

export { ListingFavoriteButton };
