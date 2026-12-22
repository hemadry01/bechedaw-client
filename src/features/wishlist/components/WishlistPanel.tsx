"use client";

import * as React from "react";
import Link from "next/link";
import { Heart, MapPin, RefreshCw, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { ListingImage } from "@/features/listing/components/ListingImage";
import { cn } from "@/lib/utils";
import {
  clearWishlist,
  fetchMyWishlist,
  removeWishlistListing,
} from "../client";
import type { WishlistItem } from "../types";

const PRICE_FORMAT = new Intl.NumberFormat("en-US");
const DATE_FORMAT = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending review",
  approved: "Approved",
  active: "Active",
  rejected: "Rejected",
  sold: "Sold",
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-teal-soft text-teal",
  active: "bg-teal-soft text-teal",
  rejected: "bg-destructive/10 text-destructive",
  sold: "bg-slate-100 text-slate-600",
};

/** Statuses that don't need a badge because the listing is normally visible. */
const QUIET_STATUSES = new Set(["approved", "active"]);

function formatPrice(value: number): string {
  return `৳ ${PRICE_FORMAT.format(value)}`;
}

function formatDate(value?: string): string {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "—" : DATE_FORMAT.format(date);
}

function WishlistPanel() {
  const [items, setItems] = React.useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [clearOpen, setClearOpen] = React.useState(false);
  const [isClearing, setIsClearing] = React.useState(false);

  const load = React.useCallback(async () => {
    const result = await fetchMyWishlist();
    setItems(result.items);
    setLoadError(result.error ?? null);
  }, []);

  React.useEffect(() => {
    let active = true;

    fetchMyWishlist().then((result) => {
      if (!active) return;
      setItems(result.items);
      setLoadError(result.error ?? null);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  async function handleRefresh() {
    setIsLoading(true);
    await load();
    setIsLoading(false);
  }

  async function handleRemove(item: WishlistItem) {
    if (busyId) return;

    setBusyId(item.listingId);
    setActionError(null);

    const result = await removeWishlistListing(item.listingId);

    setBusyId(null);

    if (result.error) {
      setActionError(result.error);
      return;
    }

    setItems((current) =>
      current.filter((entry) => entry.listingId !== item.listingId)
    );
  }

  async function handleClear() {
    if (isClearing) return;

    setIsClearing(true);
    setActionError(null);

    const result = await clearWishlist();

    setIsClearing(false);
    setClearOpen(false);

    if (result.error) {
      setActionError(result.error);
      return;
    }

    setItems([]);
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            Wishlist
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-subtle">
            Everything you saved for later, in one place.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setClearOpen(true)}
              className="h-[42px] gap-2 rounded-[10px] border-hairline bg-white px-4 text-[13px] font-semibold text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Clear wishlist
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => void handleRefresh()}
            disabled={isLoading}
            className="h-[42px] gap-2 rounded-[10px] border-hairline bg-white px-4 text-[13px] font-semibold text-workspace hover:bg-teal-soft"
          >
            <RefreshCw
              className={`size-4 ${isLoading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Refresh
          </Button>
        </div>
      </header>

      {actionError && (
        <Alert
          variant="destructive"
          className="border-destructive/30 bg-destructive/5"
        >
          <AlertTitle>Could not update your wishlist</AlertTitle>
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      )}

      {loadError && (
        <Alert className="border-slate-200 bg-slate-50 text-ink">
          <AlertTitle>Could not load your wishlist</AlertTitle>
          <AlertDescription className="text-ink/75">
            {loadError}
          </AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <div className="flex min-h-60 items-center justify-center rounded-[18px] bg-white ring-1 ring-hairline">
          <Spinner className="size-6 text-teal" />
        </div>
      ) : items.length === 0 ? (
        <Card className="rounded-[18px] py-10 ring-hairline">
          <Empty>
            <EmptyHeader>
              <EmptyMedia
                variant="icon"
                className="size-12 rounded-full bg-teal-soft text-teal [&_svg:not([class*='size-'])]:size-5"
              >
                <Heart aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle className="text-base font-bold text-workspace">
                Your wishlist is empty
              </EmptyTitle>
              <EmptyDescription>
                Save the listings you love and they will show up here.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                render={<Link href="/listings" />}
                className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
              >
                Browse listings
              </Button>
            </EmptyContent>
          </Empty>
        </Card>
      ) : (
        <Card className="rounded-[18px] py-0 ring-hairline">
          <ul className="divide-y divide-hairline">
            {items.map((item) => {
              const status = item.listing?.status?.toLowerCase();
              const showStatus = status && !QUIET_STATUSES.has(status);

              return (
                <li
                  key={item.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#f5f6f8]">
                    <ListingImage
                      src={item.listing?.image}
                      alt={item.listing?.title ?? "Saved listing"}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.listing ? (
                        <Link
                          href={`/listings/${item.listingId}`}
                          className="truncate text-sm font-bold tracking-[-0.01em] text-workspace hover:text-teal"
                        >
                          {item.listing.title}
                        </Link>
                      ) : (
                        <span className="text-sm font-semibold text-subtle">
                          This listing is no longer available.
                        </span>
                      )}

                      {item.listing?.condition ? (
                        <Badge className="h-5 bg-brand px-2 text-[10px] font-semibold text-brand-foreground capitalize">
                          {item.listing.condition}
                        </Badge>
                      ) : null}

                      {showStatus ? (
                        <Badge
                          className={cn(
                            "h-5 px-2 text-[10px] font-semibold",
                            STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600"
                          )}
                        >
                          {STATUS_LABELS[status] ?? status}
                        </Badge>
                      ) : null}
                    </div>

                    {item.listing ? (
                      <p className="mt-0.5 text-sm font-bold text-teal">
                        {formatPrice(item.listing.price)}
                      </p>
                    ) : null}

                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-subtle">
                      {item.listing?.location ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          {item.listing.location}
                        </span>
                      ) : null}
                      <span>Saved {formatDate(item.createdAt)}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {item.listing ? (
                      <Button
                        render={<Link href={`/listings/${item.listingId}`} />}
                        variant="outline"
                        className="h-9 rounded-lg border-hairline text-sm font-semibold text-workspace hover:bg-teal-soft"
                      >
                        View listing
                      </Button>
                    ) : null}

                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label={`Remove ${
                        item.listing?.title ?? "listing"
                      } from wishlist`}
                      disabled={busyId === item.listingId}
                      onClick={() => void handleRemove(item)}
                      className="size-9 rounded-lg border-hairline text-subtle hover:bg-destructive/10 hover:text-destructive"
                    >
                      {busyId === item.listingId ? (
                        <Spinner className="size-4" />
                      ) : (
                        <Trash2 className="size-4" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <AlertDialog open={clearOpen} onOpenChange={setClearOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear wishlist?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes all {items.length} saved listings from your
              wishlist. You can save them again from the marketplace.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isClearing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isClearing}
              onClick={(event) => {
                event.preventDefault();
                void handleClear();
              }}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {isClearing ? <Spinner className="size-4" /> : null}
              Clear wishlist
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export { WishlistPanel };
