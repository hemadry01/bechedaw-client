"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Minus, Plus, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { createOrder } from "@/features/order/client";
import { startSslcommerzPayment } from "@/features/payment/client";
import { useWishlistToggle } from "@/features/wishlist/hooks/use-wishlist-toggle";
import { authClient, useSession } from "@/lib/auth-client";
import { getUserRole } from "@/lib/user-role";
import { cn } from "@/lib/utils";

/** Upper bound for the quantity stepper (no stock data from the API yet). */
const MAX_QUANTITY = 10;

const PRICE_FORMAT = new Intl.NumberFormat("en-US");

function formatPrice(value: number): string {
  return `৳ ${PRICE_FORMAT.format(value)}`;
}

/**
 * Primary actions on the listing details page.
 * Buy now opens a checkout dialog that places the order and hands the buyer to
 * SSLCommerz; the wishlist toggle requires a signed-in user. Guests are sent to
 * sign in and brought back to this listing afterwards.
 */
function ListingActions({
  listingId,
  title,
  price,
}: {
  listingId: string;
  title: string;
  price: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const [quantity, setQuantity] = React.useState(1);
  const {
    saved,
    isBusy: isWishlistBusy,
    error: wishlistError,
    toggle: toggleWishlist,
  } = useWishlistToggle(listingId);
  const [checkoutOpen, setCheckoutOpen] = React.useState(false);
  const [isPaying, setIsPaying] = React.useState(false);
  const [paymentError, setPaymentError] = React.useState<string | null>(null);
  const [placedOrderId, setPlacedOrderId] = React.useState<string | null>(null);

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

    setPaymentError(null);
    setPlacedOrderId(null);
    setCheckoutOpen(true);
  }

  async function handlePayment() {
    if (isPaying) return;

    setIsPaying(true);
    setPaymentError(null);

    let orderId = placedOrderId;

    if (!orderId) {
      const result = await createOrder({ listingId, quantity });

      if (result.error || !result.order) {
        setIsPaying(false);
        setPaymentError(result.error ?? "The order could not be placed.");
        return;
      }

      orderId = result.order.id;
      setPlacedOrderId(orderId);
    }

    const payment = await startSslcommerzPayment(orderId, {
      returnTo:
        getUserRole(session?.user?.role) === "SELL"
          ? "/dashboard/seller/purchases"
          : "/dashboard/orders",
    });

    if (!payment.gatewayUrl) {
      setIsPaying(false);
      setPaymentError(payment.error ?? "Payment could not be started.");
      return;
    }

    window.location.assign(payment.gatewayUrl);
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
          disabled={isWishlistBusy}
          onClick={() => void toggleWishlist()}
          className="h-11 rounded-lg bg-ink text-sm font-semibold text-white hover:bg-ink/90"
        >
          <Heart
            className={cn("size-4", saved && "fill-current")}
            aria-hidden="true"
          />
          {saved ? "Added to wishlist" : "Add to wishlist"}
        </Button>
      </div>

      {wishlistError ? (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
        >
          {wishlistError}
        </p>
      ) : null}

      <Dialog
        open={checkoutOpen}
        onOpenChange={(open) => {
          if (!isPaying) setCheckoutOpen(open);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Checkout</DialogTitle>
            <DialogDescription>
              Review your order, then pay securely through SSLCommerz.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 text-sm">
            <div className="flex items-start justify-between gap-4">
              <span className="line-clamp-2 font-medium text-ink">{title}</span>
              <span className="shrink-0 text-subtle">× {quantity}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-subtle">Unit price</span>
              <span className="font-medium text-ink">{formatPrice(price)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-3">
              <span className="font-semibold text-ink">Total</span>
              <span className="text-base font-bold text-ink">
                {formatPrice(price * quantity)}
              </span>
            </div>
          </div>

          {placedOrderId ? (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
              Order #{placedOrderId.slice(-8).toUpperCase()} was saved. You can
              retry the payment here or later from My orders.
            </p>
          ) : null}

          {paymentError ? (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
            >
              {paymentError}
            </p>
          ) : null}

          <p className="flex items-center gap-1.5 text-xs text-subtle">
            <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
            You will be redirected to SSLCommerz to complete the payment.
          </p>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPaying}
              onClick={() => setCheckoutOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={isPaying}
              onClick={() => void handlePayment()}
              className="bg-brand text-brand-foreground hover:bg-brand-dark"
            >
              {isPaying ? <Spinner className="size-4" /> : null}
              {isPaying
                ? "Starting payment…"
                : `Pay ${formatPrice(price * quantity)}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export { ListingActions };
