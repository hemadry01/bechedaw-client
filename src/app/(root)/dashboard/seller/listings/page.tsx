"use client";

import * as React from "react";
import Link from "next/link";
import { Eye, MapPin, Plus, RefreshCw, Store, Trash2 } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deleteMyListing, fetchMyListings } from "@/features/listing/client";
import { ListingImage } from "@/features/listing/components/ListingImage";
import type { Listing } from "@/features/listing/types";
import { cn } from "@/lib/utils";

const HEAD_CLASS =
  "text-[11px] font-bold tracking-[0.08em] text-subtle uppercase";

const PRICE_FORMAT = new Intl.NumberFormat("en-US");
const DATE_FORMAT = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

const STATUS_STYLES: Record<string, string> = {
  approved: "bg-teal-soft text-teal",
  pending: "bg-amber-100 text-amber-700",
  rejected: "bg-destructive/10 text-destructive",
  sold: "bg-slate-100 text-slate-600",
};

function normalizeStatus(status?: string): string {
  return status?.trim().toLowerCase() || "unknown";
}

function statusLabel(status?: string): string {
  const normalized = normalizeStatus(status);

  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function formatPrice(value: number): string {
  return `৳ ${PRICE_FORMAT.format(value)}`;
}

function formatDate(value?: string): string {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "—" : DATE_FORMAT.format(date);
}

function StatusBadge({ status }: { status?: string }) {
  const normalized = normalizeStatus(status);

  return (
    <Badge
      className={cn(
        "h-6 rounded-full px-2.5 text-[11px] font-semibold",
        STATUS_STYLES[normalized] ?? "bg-slate-100 text-slate-600"
      )}
    >
      {statusLabel(status)}
    </Badge>
  );
}

const MyListingsPage = () => {
  const [listings, setListings] = React.useState<Listing[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState<Listing | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const load = React.useCallback(async () => {
    const result = await fetchMyListings();
    setListings(result.listings);
    setLoadError(result.error ?? null);
  }, []);

  React.useEffect(() => {
    let active = true;

    fetchMyListings().then((result) => {
      if (!active) return;
      setListings(result.listings);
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

  async function handleDelete() {
    if (!deleting || isDeleting) return;

    setIsDeleting(true);
    setActionError(null);

    const removedId = deleting.id;
    const result = await deleteMyListing(removedId);

    setIsDeleting(false);

    if (result.error) {
      setActionError(result.error);
      setDeleting(null);
      return;
    }

    setDeleting(null);
    setListings((current) => current.filter((item) => item.id !== removedId));
  }

  const counts = React.useMemo(
    () =>
      listings.reduce<Record<string, number>>((summary, listing) => {
        const status = normalizeStatus(listing.status);
        summary[status] = (summary[status] ?? 0) + 1;
        return summary;
      }, {}),
    [listings]
  );

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            My listings
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-subtle">
            Manage the items you have listed for sale and track their review
            status.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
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
          <Button
            render={<Link href="/dashboard/seller/listings/add" />}
            className="h-[42px] gap-2 rounded-[10px] bg-teal px-4 text-[13px] font-semibold text-white hover:bg-teal/90"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add listing
          </Button>
        </div>
      </header>

      <div className="flex flex-wrap gap-2.5">
        <Badge className="h-7 rounded-full bg-teal-soft px-3 text-xs font-semibold text-teal">
          {listings.length} total
        </Badge>
        <Badge className="h-7 rounded-full bg-teal-soft px-3 text-xs font-semibold text-teal">
          {counts.approved ?? 0} approved
        </Badge>
        <Badge className="h-7 rounded-full bg-amber-100 px-3 text-xs font-semibold text-amber-700">
          {counts.pending ?? 0} pending
        </Badge>
        <Badge className="h-7 rounded-full bg-destructive/10 px-3 text-xs font-semibold text-destructive">
          {counts.rejected ?? 0} rejected
        </Badge>
        <Badge className="h-7 rounded-full bg-slate-100 px-3 text-xs font-semibold text-slate-600">
          {counts.sold ?? 0} sold
        </Badge>
      </div>

      {actionError && (
        <Alert
          variant="destructive"
          className="border-destructive/30 bg-destructive/5"
        >
          <AlertTitle>Could not update your listings</AlertTitle>
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      )}

      {loadError && (
        <Alert className="border-slate-200 bg-slate-50 text-ink">
          <AlertTitle>Could not load your listings</AlertTitle>
          <AlertDescription className="text-ink/75">
            {loadError}
          </AlertDescription>
        </Alert>
      )}

      <Card className="rounded-[18px] py-5 ring-hairline">
        <CardHeader className="px-7 pb-3">
          <CardTitle className="text-lg font-bold text-workspace">
            All listings
          </CardTitle>
        </CardHeader>
        <CardContent className="px-7">
          {isLoading ? (
            <div className="flex min-h-40 items-center justify-center">
              <Spinner className="size-6 text-teal" />
            </div>
          ) : listings.length === 0 ? (
            <Empty className="border border-dashed border-hairline">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-teal-soft text-teal">
                  <Store aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No listings yet</EmptyTitle>
                <EmptyDescription>
                  Create your first listing and it will show up here while it
                  waits for review.
                </EmptyDescription>
              </EmptyHeader>
              <Button
                render={<Link href="/dashboard/seller/listings/add" />}
                className="h-10 rounded-lg bg-teal px-4 text-sm font-semibold text-white hover:bg-teal/90"
              >
                Create a listing
              </Button>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-hairline hover:bg-transparent">
                  <TableHead className={`${HEAD_CLASS} pl-0`}>Listing</TableHead>
                  <TableHead className={HEAD_CLASS}>Price</TableHead>
                  <TableHead className={HEAD_CLASS}>Status</TableHead>
                  <TableHead className={`${HEAD_CLASS} hidden md:table-cell`}>
                    Views
                  </TableHead>
                  <TableHead
                    className={`${HEAD_CLASS} hidden text-right lg:table-cell`}
                  >
                    Created
                  </TableHead>
                  <TableHead className={`${HEAD_CLASS} pr-0 text-right`}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {listings.map((listing) => (
                  <TableRow
                    key={listing.id}
                    className="border-hairline hover:bg-transparent"
                  >
                    <TableCell className="max-w-[320px] py-3 pl-0 whitespace-normal">
                      <div className="flex items-center gap-3">
                        <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-[#f5f6f8]">
                          <ListingImage
                            src={listing.image}
                            alt={listing.title}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-workspace">
                            {listing.title}
                          </p>
                          {listing.location ? (
                            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-subtle">
                              <MapPin
                                className="size-3 shrink-0"
                                aria-hidden="true"
                              />
                              {listing.location}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 text-xs font-semibold text-workspace">
                      {formatPrice(listing.price)}
                    </TableCell>
                    <TableCell className="py-3">
                      <StatusBadge status={listing.status} />
                    </TableCell>
                    <TableCell className="hidden py-3 text-xs text-subtle md:table-cell">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="size-3.5" aria-hidden="true" />
                        {PRICE_FORMAT.format(listing.views ?? 0)}
                      </span>
                    </TableCell>
                    <TableCell className="hidden py-3 text-right text-xs text-subtle lg:table-cell">
                      {formatDate(listing.createdAt)}
                    </TableCell>
                    <TableCell className="py-3 pr-0">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          render={<Link href={`/listings/${listing.id}`} />}
                          className="h-8 gap-1.5 rounded-lg border-hairline px-2.5 text-xs font-semibold text-workspace hover:bg-teal-soft"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          View
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          onClick={() => setDeleting(listing)}
                          aria-label={`Delete ${listing.title}`}
                          className="border-destructive/30 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <AlertDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleting(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete listing?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting
                ? `"${deleting.title}" will be removed from your shop permanently. This cannot be undone.`
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              className="gap-2 bg-destructive text-white hover:bg-destructive/90"
            >
              {isDeleting ? <Spinner className="size-4" /> : null}
              Delete listing
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default MyListingsPage;
