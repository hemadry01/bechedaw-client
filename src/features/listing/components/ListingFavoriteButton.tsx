"use client";

import * as React from "react";
import { Heart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Toggles the listing's saved state.
 * Purely local for now: there is no favorites endpoint yet.
 */
function ListingFavoriteButton({ title }: { title: string }) {
  const [favorite, setFavorite] = React.useState(false);

  return (
    <Button
      type="button"
      variant="secondary"
      size="icon-sm"
      aria-pressed={favorite}
      aria-label={
        favorite
          ? `Remove ${title} from favorites`
          : `Add ${title} to favorites`
      }
      onClick={() => setFavorite((value) => !value)}
      className="rounded-full border border-slate-200/80 bg-white/95 text-ink shadow-sm hover:bg-white hover:text-brand"
    >
      <Heart
        className={cn(
          "transition-colors",
          favorite && "fill-brand text-brand"
        )}
        aria-hidden="true"
      />
    </Button>
  );
}

export { ListingFavoriteButton };
