"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { authClient, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

/** Upper bound for the quantity stepper (no stock data from the API yet). */
const MAX_QUANTITY = 10;

/**
 * Primary actions on the listing details page.
 * Buy now and the wishlist toggle require a signed-in user; guests are sent to
 * sign in and brought back to this listing afterwards.
 */
function ListingActions({ title }: { title: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const [quantity, setQuantity] = React.useState(1);
  const [saved, setSaved] = React.useState(false);

  /**
   * Returns true when the visitor is signed in. Otherwise redirects to the
   * sign-in page with this listing as the post-login destination.
   */
  async function ensureSignedIn(): Promise<boolean> {
    if (session) return true;

    try {
      // The session may still be loading; ask better-auth directly.
      const { data } = await authClient.getSession();
      if (data?.session) return true;
    } catch {
      // Fall through to the sign-in redirect when the session can't be checked.
    }

    router.push(`/sign-in?redirect=${encodeURIComponent(pathname)}`);
    return false;
  }

  async function handleBuyNow() {
    if (!(await ensureSignedIn())) return;
    // There is no checkout flow yet, so there is nothing else to do here.
  }

  async function handleWishlist() {
    if (!(await ensureSignedIn())) return;
    setSaved((value) => !value);
  }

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
          onClick={() => void handleBuyNow()}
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
          onClick={() => void handleWishlist()}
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
