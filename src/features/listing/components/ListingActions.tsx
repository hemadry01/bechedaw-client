"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Clock, Heart, Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { createOrder, fetchMyOrders } from "@/features/order/client";
import { MAX_ORDER_QUANTITY, type Order } from "@/features/order/types";
import { canPayOrder } from "@/features/payment/types";
import { useWishlistToggle } from "@/features/wishlist/hooks/use-wishlist-toggle";
import { authClient, useSession } from "@/lib/auth-client";
import { getUserRole, type UserRole } from "@/lib/user-role";
import { cn } from "@/lib/utils";

/** Where a signed-in buyer manages their pending items. */
function pendingItemsHref(role?: UserRole | null): string {
  switch (role) {
    case "SELL":
      return "/dashboard/seller/purchases";
    case "ADMIN":
      return "/dashboard/admin";
    default:
      return "/dashboard/orders";
  }
}

/**
 * Primary actions on the listing details page.
 * Buy now saves the item as a pending order on the buyer's dashboard without
 * leaving this page; the buyer can then adjust the quantity and pay there.
 * The wishlist toggle requires a signed-in user; guests are sent to sign in
 * and brought back to this listing afterwards.
 */
function ListingActions({
  listingId,
  title,
}: {
  listingId: string;
  title: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const [quantity, setQuantity] = React.useState(1);
  const [isPlacing, setIsPlacing] = React.useState(false);
  const [placedOrderId, setPlacedOrderId] = React.useState<string | null>(null);
  const [userRole, setUserRole] = React.useState<string | null>(null);
  const [orderError, setOrderError] = React.useState<string | null>(null);
  const {
    saved,
    isBusy: isWishlistBusy,
    error: wishlistError,
    toggle: toggleWishlist,
  } = useWishlistToggle(listingId);

  const isPending = Boolean(placedOrderId);
  const dashboardHref = pendingItemsHref(
    getUserRole(session?.user?.role ?? userRole)
  );

  // Restore the pending state when the buyer revisits this listing.
  React.useEffect(() => {
    if (!session?.user || isPending) return;

    let active = true;

    fetchMyOrders().then((result) => {
      if (!active || result.error) return;

      const existing = result.orders.find(
        (order: Order) =>
          order.listingId === listingId &&
          order.status === "pending" &&
          canPayOrder(order.paymentStatus)
      );

      if (existing) setPlacedOrderId(existing.id);
    });

    return () => {
      active = false;
    };
  }, [isPending, listingId, session?.user]);

  /**
   * Returns the signed-in user's role (via better-auth if the session is still
   * loading). Otherwise redirects to sign-in with this listing as the
   * post-login destination.
   */
  async function ensureSignedIn(): Promise<string | null> {
    if (session?.user) return session.user.role;

    try {
      // The session may still be loading; ask better-auth directly.
      const { data } = await authClient.getSession();
      if (data?.session) return data.user.role;
    } catch {
      // Fall through to the sign-in redirect when the session can't be checked.
    }

    router.push(`/sign-in?redirect=${encodeURIComponent(pathname)}`);
    return null;
  }

  async function handleBuyNow() {
    if (isPlacing || isPending) return;

    const role = await ensureSignedIn();
    if (role === null) return;

    setUserRole(role);
    setIsPlacing(true);
    setOrderError(null);

    // Reuse an existing pending order if one was just created in another tab.
    const existing = await fetchMyOrders();
    const pendingOrder = existing.orders.find(
      (order: Order) =>
        order.listingId === listingId &&
        order.status === "pending" &&
        canPayOrder(order.paymentStatus)
    );

    if (pendingOrder) {
      setPlacedOrderId(pendingOrder.id);
      setIsPlacing(false);
      return;
    }

    const result = await createOrder({ listingId, quantity });

    if (result.error || !result.order) {
      setIsPlacing(false);
      setOrderError(result.error ?? "The item could not be added to your dashboard.");
      return;
    }

    setPlacedOrderId(result.order.id);
    setIsPlacing(false);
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
            disabled={isPending || quantity <= 1}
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
            disabled={isPending || quantity >= MAX_ORDER_QUANTITY}
            onClick={() =>
              setQuantity((value) => Math.min(MAX_ORDER_QUANTITY, value + 1))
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
          disabled={isPlacing || isPending}
          onClick={() => void handleBuyNow()}
          className={cn(
            "h-11 rounded-lg text-sm font-semibold",
            isPending
              ? "bg-amber-100 text-amber-800 hover:bg-amber-100"
              : "bg-brand text-brand-foreground hover:bg-brand-dark"
          )}
        >
          {isPlacing ? <Spinner className="size-4" /> : null}
          {isPending ? <Clock className="size-4" aria-hidden="true" /> : null}
          {isPlacing
            ? "Adding to dashboard…"
            : isPending
              ? "Pending in dashboard"
              : "Buy now"}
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

      {isPending ? (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          This item is saved as pending. Adjust the quantity and pay from{" "}
          <Link
            href={dashboardHref}
            className="font-semibold underline underline-offset-2 outline-none hover:text-amber-950 focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            your dashboard
          </Link>
          .
        </p>
      ) : null}

      {orderError ? (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
        >
          {orderError}
        </p>
      ) : null}

      {wishlistError ? (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
        >
          {wishlistError}
        </p>
      ) : null}
    </div>
  );
}

export { ListingActions };
