import Link from "next/link";
import { Eye, MapPin, Package, Plus, Star } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCategories } from "@/features/category/api";
import { getListings } from "../api";
import { AdminListingActions } from "./AdminListingActions";
import { ListingImage } from "./ListingImage";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

const STATUS_STYLES: Record<string, string> = {
  active: "bg-teal-soft text-teal",
  pending: "bg-amber-100 text-amber-700",
  sold: "bg-slate-100 text-slate-600",
  rejected: "bg-destructive/10 text-destructive",
  draft: "bg-slate-100 text-slate-600",
};

function formatPrice(price: number): string {
  return `৳ ${NUMBER_FORMAT.format(price)}`;
}

function formatDate(value?: string): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

const HEAD_CLASS =
  "text-[11px] font-bold tracking-[0.08em] text-subtle uppercase";

/**
 * Admin listing overview: every listing from the marketplace API in one
 * table, with a shortcut to the "Add Listing" form.
 */
async function AdminListingsPanel() {
  const [listings, categories] = await Promise.all([
    getListings({ includeUnpublished: true }).catch(() => null),
    getCategories().catch(() => []),
  ]);

  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name])
  );

  const activeCount =
    listings?.filter((listing) => listing.status?.toLowerCase() === "active")
      .length ?? 0;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            Listings
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-subtle">
            Every listing on the marketplace. Review what sellers have posted,
            or add a listing on someone&apos;s behalf.
          </p>
        </div>
        <Button
          render={<Link href="/admin/listings/add" />}
          className="h-[42px] gap-2 rounded-[10px] bg-teal px-4 text-[13px] font-semibold text-white hover:bg-teal/90"
        >
          <Plus className="size-4" aria-hidden="true" />
          Add Listing
        </Button>
      </header>

      {listings ? (
        <div className="flex flex-wrap gap-2.5">
          <Badge className="h-7 rounded-full bg-teal-soft px-3 text-xs font-semibold text-teal">
            {listings.length} total
          </Badge>
          <Badge className="h-7 rounded-full bg-slate-100 px-3 text-xs font-semibold text-slate-600">
            {activeCount} active
          </Badge>
        </div>
      ) : null}

      <Card className="rounded-[18px] py-5 ring-hairline">
        <CardHeader className="px-7 pb-3">
          <h2 className="text-lg font-bold text-workspace">All listings</h2>
        </CardHeader>
        <CardContent className="px-7">
          {listings === null ? (
            <Alert
              variant="destructive"
              className="border-destructive/30 bg-destructive/5"
            >
              <AlertTitle>Could not load listings</AlertTitle>
              <AlertDescription>
                The marketplace API did not respond. Refresh the page to try
                again.
              </AlertDescription>
            </Alert>
          ) : listings.length === 0 ? (
            <Empty className="border border-dashed border-hairline">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-teal-soft text-teal">
                  <Package aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No listings yet</EmptyTitle>
                <EmptyDescription>
                  Listings created by sellers or admins will appear here.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  render={<Link href="/admin/listings/add" />}
                  className="h-9 gap-2 rounded-[10px] bg-teal px-4 text-[13px] font-semibold text-white hover:bg-teal/90"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add Listing
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-hairline hover:bg-transparent">
                  <TableHead className={`${HEAD_CLASS} pl-0`}>Listing</TableHead>
                  <TableHead className={HEAD_CLASS}>Category</TableHead>
                  <TableHead className={HEAD_CLASS}>Condition</TableHead>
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
                          <p className="flex min-w-0 items-center gap-1 text-xs font-bold text-workspace">
                            <span className="truncate">{listing.title}</span>
                            {listing.isFeatured ? (
                              <Star
                                className="size-3 shrink-0 fill-amber-400 text-amber-400"
                                aria-label="Featured"
                              />
                            ) : null}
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
                    <TableCell className="py-3 text-xs text-subtle">
                      {categoryNames.get(listing.categoryId ?? "") ??
                        "Uncategorized"}
                    </TableCell>
                    <TableCell className="py-3 text-xs text-subtle capitalize">
                      {listing.condition || "—"}
                    </TableCell>
                    <TableCell className="py-3 text-xs font-semibold text-workspace">
                      {formatPrice(listing.price)}
                    </TableCell>
                    <TableCell className="py-3">
                      {listing.status ? (
                        <Badge
                          className={`h-6 rounded-full px-2.5 text-[11px] font-semibold ${
                            STATUS_STYLES[listing.status.toLowerCase()] ??
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {listing.status}
                        </Badge>
                      ) : (
                        <span className="text-xs text-subtle">—</span>
                      )}
                    </TableCell>
                    <TableCell className="hidden py-3 text-xs text-subtle md:table-cell">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="size-3.5" aria-hidden="true" />
                        {NUMBER_FORMAT.format(listing.views ?? 0)}
                      </span>
                    </TableCell>
                    <TableCell className="hidden py-3 text-right text-xs text-subtle lg:table-cell">
                      {formatDate(listing.createdAt)}
                    </TableCell>
                    <TableCell className="py-3 pr-0">
                      <AdminListingActions
                        listingId={listing.id}
                        status={listing.status}
                        isFeatured={listing.isFeatured}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export { AdminListingsPanel };
