"use client";

import * as React from "react";
import { Heart, Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Upper bound for the quantity stepper (no stock data from the API yet). */
const MAX_QUANTITY = 10;

/**
 * Primary actions on the listing details page.
 * Local-only for now: there is no checkout, stock, or favorites endpoint yet.
 */
function ListingActions({ title }: { title: string }) {
  const [quantity, setQuantity] = React.useState(1);
  const [saved, setSaved] = React.useState(false);

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between gap-4">
        <span id="quantity-label" className="text-sm font-semibold text-ink">
          Quantity
        </span>
        <div
          role="group"
          aria-labelledby="quantity-label"
          className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white"
        >
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            className="flex size-9 items-center justify-center rounded-l-lg text-ink transition-colors outline-none hover:bg-[#f5f6f8] focus-visible:ring-3 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-40"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <span
            aria-live="polite"
            className="w-10 text-center text-sm font-semibold text-ink"
          >
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={quantity >= MAX_QUANTITY}
            onClick={() =>
              setQuantity((value) => Math.min(MAX_QUANTITY, value + 1))
            }
            className="flex size-9 items-center justify-center rounded-r-lg text-ink transition-colors outline-none hover:bg-[#f5f6f8] focus-visible:ring-3 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-40"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Button
          type="button"
          className="h-11 rounded-lg bg-brand text-sm font-semibold text-brand-foreground hover:bg-brand-dark"
        >
          Buy now
        </Button>
        <Button
          type="button"
          variant="secondary"
          aria-pressed={saved}
          aria-label={
            saved
              ? `Remove ${title} from wishlist`
              : `Add ${title} to wishlist`
          }
          onClick={() => setSaved((value) => !value)}
          className="h-11 rounded-lg bg-ink text-sm font-semibold text-white hover:bg-ink/90"
        >
          <Heart
            className={cn("size-4", saved && "fill-current")}
            aria-hidden="true"
          />
          {saved ? "Added to wishlist" : "Add to wishlist"}
        </Button>
      </div>
    </div>
  );
}

export { ListingActions };
