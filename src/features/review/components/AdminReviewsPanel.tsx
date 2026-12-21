"use client";

import * as React from "react";
import {
  Eye,
  EyeOff,
  MessageSquareText,
  Pencil,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";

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
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deleteReview, fetchAllReviews, setReviewHidden } from "../client";
import { summarizeReviews } from "../summary";
import type { Review } from "../types";
import { RatingStars } from "./RatingStars";
import { ReviewFormDialog } from "./ReviewFormDialog";

const HEAD_CLASS =
  "text-[11px] font-bold tracking-[0.08em] text-subtle uppercase";

const DATE_FORMAT = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

const RATING_OPTIONS = [5, 4, 3, 2, 1] as const;

function formatDate(value?: string): string {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "—" : DATE_FORMAT.format(date);
}

function reviewerInitials(name?: string): string {
  const initials = (name ?? "Bechedaw")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "B";
}

/** True when the review was edited well after it was created. */
function wasEdited(review: Review): boolean {
  if (!review.updatedAt) return false;

  const created = Date.parse(review.createdAt);
  const updated = Date.parse(review.updatedAt);

  return (
    Number.isFinite(created) &&
    Number.isFinite(updated) &&
    updated - created > 1000
  );
}

/**
 * Admin review manager: lists every review from the Bechedaw API and lets
 * admins fix a rating/comment or remove inappropriate reviews.
 */
function AdminReviewsPanel() {
  const [reviews, setReviews] = React.useState<Review[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [ratingFilter, setRatingFilter] = React.useState("all");
  const [editing, setEditing] = React.useState<Review | null>(null);
  const [deleting, setDeleting] = React.useState<Review | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    const result = await fetchAllReviews();
    setReviews(result.reviews);
    setError(result.error ?? null);
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    let active = true;

    fetchAllReviews().then((result) => {
      if (!active) return;
      setReviews(result.reviews);
      setError(result.error ?? null);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  async function handleDelete() {
    if (!deleting) return;

    setIsDeleting(true);
    setActionError(null);

    const result = await deleteReview(deleting.id);

    setIsDeleting(false);

    if (result.error) {
      setActionError(result.error);
      setDeleting(null);
      return;
    }

    setDeleting(null);
    await load();
  }

  async function handleToggleHidden(review: Review) {
    const hidden = !review.hidden;

    setTogglingId(review.id);
    setActionError(null);

    const result = await setReviewHidden(review.id, hidden);

    setTogglingId(null);

    if (result.error) {
      setActionError(result.error);
      return;
    }

    setReviews((current) =>
      current.map((item) => (item.id === review.id ? { ...item, hidden } : item))
    );
  }

  const summary = React.useMemo(() => summarizeReviews(reviews), [reviews]);
  const lowRatingCount = reviews.filter((review) => review.rating <= 2).length;
  const hiddenCount = reviews.filter((review) => review.hidden).length;

  const filteredReviews = React.useMemo(() => {
    const search = query.trim().toLowerCase();

    return reviews.filter((review) => {
      if (ratingFilter !== "all" && review.rating !== Number(ratingFilter)) {
        return false;
      }

      if (!search) return true;

      return [
        review.reviewerName,
        review.listingTitle,
        review.listingId,
        review.comment,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search));
    });
  }, [reviews, query, ratingFilter]);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            Reviews
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-subtle">
            Moderate what buyers say about listings. Fix a mistaken rating,
            hide reviews from listing pages, or remove ones that break the
            marketplace rules.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setIsLoading(true);
            void load();
          }}
          disabled={isLoading}
          className="h-[42px] gap-2 rounded-[10px] border-hairline bg-white px-4 text-[13px] font-semibold text-workspace hover:bg-teal-soft"
        >
          <RefreshCw
            className={`size-4 ${isLoading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          Refresh
        </Button>
      </header>

      <div className="flex flex-wrap gap-2.5">
        <Badge className="h-7 rounded-full bg-teal-soft px-3 text-xs font-semibold text-teal">
          {reviews.length} total
        </Badge>
        <Badge className="h-7 gap-1 rounded-full bg-slate-100 px-3 text-xs font-semibold text-slate-600">
          <Star
            className="size-3 fill-[#f5b301] text-[#f5b301]"
            aria-hidden="true"
          />
          {summary.average.toFixed(1)} average
        </Badge>
        <Badge className="h-7 rounded-full bg-amber-100 px-3 text-xs font-semibold text-amber-700">
          {lowRatingCount} low rating{lowRatingCount === 1 ? "" : "s"}
        </Badge>
        <Badge className="h-7 gap-1 rounded-full bg-slate-100 px-3 text-xs font-semibold text-slate-600">
          <EyeOff className="size-3" aria-hidden="true" />
          {hiddenCount} hidden
        </Badge>
      </div>

      {actionError && (
        <Alert
          variant="destructive"
          className="border-destructive/30 bg-destructive/5"
        >
          <AlertTitle>Could not update the review</AlertTitle>
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      )}

      <Card className="rounded-[18px] py-5 ring-hairline">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-7 pb-3">
          <h2 className="text-lg font-bold text-workspace">All reviews</h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search reviewer, listing or comment…"
              aria-label="Search reviews"
              className="h-9 sm:w-64"
            />
            <NativeSelect
              value={ratingFilter}
              onChange={(event) => setRatingFilter(event.target.value)}
              aria-label="Filter by rating"
              className="sm:w-36"
            >
              <NativeSelectOption value="all">All ratings</NativeSelectOption>
              {RATING_OPTIONS.map((rating) => (
                <NativeSelectOption key={rating} value={String(rating)}>
                  {rating} star{rating === 1 ? "" : "s"}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        </CardHeader>
        <CardContent className="px-7">
          {isLoading ? (
            <div className="flex min-h-40 items-center justify-center">
              <Spinner className="size-6 text-teal" />
            </div>
          ) : error ? (
            <Alert
              variant="destructive"
              className="border-destructive/30 bg-destructive/5"
            >
              <AlertTitle>Could not load reviews</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : reviews.length === 0 ? (
            <Empty className="border border-dashed border-hairline">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-teal-soft text-teal">
                  <MessageSquareText aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No reviews yet</EmptyTitle>
                <EmptyDescription>
                  Reviews buyers leave on listings will appear here for
                  moderation.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : filteredReviews.length === 0 ? (
            <Empty className="border border-dashed border-hairline">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-teal-soft text-teal">
                  <MessageSquareText aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No matching reviews</EmptyTitle>
                <EmptyDescription>
                  Try a different search term or rating filter.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-hairline hover:bg-transparent">
                  <TableHead className={`${HEAD_CLASS} pl-0`}>
                    Reviewer
                  </TableHead>
                  <TableHead className={`${HEAD_CLASS} hidden sm:table-cell`}>
                    Listing
                  </TableHead>
                  <TableHead className={HEAD_CLASS}>Rating</TableHead>
                  <TableHead className={`${HEAD_CLASS} hidden md:table-cell`}>
                    Comment
                  </TableHead>
                  <TableHead className={`${HEAD_CLASS} hidden lg:table-cell`}>
                    Date
                  </TableHead>
                  <TableHead className={`${HEAD_CLASS} pr-0 text-right`}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReviews.map((review) => (
                  <TableRow
                    key={review.id}
                    className="border-hairline hover:bg-transparent"
                  >
                    <TableCell className="py-4 pl-0 whitespace-normal">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-soft text-[11px] font-bold text-teal"
                          aria-hidden="true"
                        >
                          {reviewerInitials(review.reviewerName)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <p className="truncate text-xs font-bold text-workspace">
                              {review.reviewerName || "Bechedaw"}
                            </p>
                            {review.hidden ? (
                              <Badge className="h-5 shrink-0 rounded-full bg-slate-100 px-2 text-[10px] font-semibold text-slate-600">
                                Hidden
                              </Badge>
                            ) : null}
                          </div>
                          <p className="truncate text-[11px] text-subtle">
                            Reviewer
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden max-w-[200px] py-4 whitespace-normal sm:table-cell">
                      <p className="truncate text-xs font-semibold text-workspace">
                        {review.listingTitle || "Unknown listing"}
                      </p>
                      <p className="truncate font-mono text-[10px] text-subtle">
                        #{review.listingId.slice(-8)}
                      </p>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex flex-col gap-1">
                        <RatingStars
                          value={review.rating}
                          starClassName="size-3.5"
                        />
                        <span className="text-[11px] font-semibold text-subtle">
                          {review.rating}/5
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden max-w-[320px] py-4 text-xs text-subtle md:table-cell">
                      <p className="line-clamp-2 whitespace-normal">
                        {review.comment || "No comment"}
                      </p>
                    </TableCell>
                    <TableCell className="hidden py-4 text-xs whitespace-nowrap text-subtle lg:table-cell">
                      {formatDate(review.createdAt)}
                      {wasEdited(review) ? (
                        <span className="block text-[10px]">edited</span>
                      ) : null}
                    </TableCell>
                    <TableCell className="py-4 pr-0 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          onClick={() => void handleToggleHidden(review)}
                          disabled={togglingId === review.id}
                          aria-label={`${
                            review.hidden ? "Unhide" : "Hide"
                          } review by ${review.reviewerName || "Bechedaw"}`}
                          className="border-hairline text-workspace hover:bg-teal-soft"
                        >
                          {togglingId === review.id ? (
                            <Spinner className="size-3.5" />
                          ) : review.hidden ? (
                            <Eye className="size-3.5" aria-hidden="true" />
                          ) : (
                            <EyeOff className="size-3.5" aria-hidden="true" />
                          )}
                        </Button>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          onClick={() => setEditing(review)}
                          aria-label={`Edit review by ${
                            review.reviewerName || "Bechedaw"
                          }`}
                          className="border-hairline text-workspace hover:bg-teal-soft"
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          onClick={() => setDeleting(review)}
                          aria-label={`Delete review by ${
                            review.reviewerName || "Bechedaw"
                          }`}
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

      <ReviewFormDialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        review={editing}
        onSaved={load}
      />

      <AlertDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleting(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete review?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting
                ? `The ${deleting.rating}-star review by "${
                    deleting.reviewerName || "Bechedaw"
                  }" will be removed permanently from the listing.`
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
              Delete review
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export { AdminReviewsPanel };
