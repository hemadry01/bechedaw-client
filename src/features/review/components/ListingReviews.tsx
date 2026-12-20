"use client";

import * as React from "react";
import Link from "next/link";
import { Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { createReview } from "../client";
import { recordCreatedReview } from "../store";
import { summarizeReviews, type ReviewSummary } from "../summary";
import type { Review, StarRating } from "../types";
import { RatingStars } from "./RatingStars";

const STARS: StarRating[] = [1, 2, 3, 4, 5];

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function ReviewForm({
  listingId,
  onCreated,
}: {
  listingId: string;
  onCreated: (review: Review) => void;
}) {
  const [rating, setRating] = React.useState<StarRating | 0>(0);
  const [comment, setComment] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const { data: session } = useSession();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");

    if (!rating) {
      setError("Please select a rating.");
      return;
    }

    setSubmitting(true);

    try {
      const review = await createReview({
        listingId,
        rating,
        comment: comment.trim(),
      });

      onCreated(review);
      recordCreatedReview(review);
      setRating(0);
      setComment("");
      setError(null);
      setStatus("Thanks! Your review has been added.");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Your review could not be submitted."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <h3 className="text-lg font-bold tracking-[-0.02em] text-ink">
        Write a review
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Bought this item? Share your experience with other buyers.
      </p>
      {session?.user.name ? (
        <p className="mt-2 text-xs text-muted-foreground">
          Signed in as{" "}
          <span className="font-semibold text-ink">{session.user.name}</span>{" "}
          — your review will be posted under this account.
        </p>
      ) : null}

      <fieldset className="mt-5">
        <legend className="text-sm font-semibold text-ink">
          Your rating
        </legend>
        <div className="mt-2 flex flex-wrap items-center gap-1">
          {STARS.map((star) => (
            <label
              key={star}
              className="cursor-pointer rounded p-0.5 outline-none focus-within:ring-3 focus-within:ring-brand/25"
            >
              <input
                type="radio"
                name="rating"
                value={star}
                checked={rating === star}
                onChange={() => setRating(star)}
                className="sr-only"
              />
              <span className="sr-only">
                {star} star{star === 1 ? "" : "s"}
              </span>
              <Star
                aria-hidden="true"
                className={cn(
                  "size-7 transition-colors",
                  star <= rating
                    ? "fill-[#f5b301] text-[#f5b301]"
                    : "text-slate-300 hover:fill-[#f5b301] hover:text-[#f5b301]"
                )}
              />
            </label>
          ))}
          <span className="ml-2 text-sm text-muted-foreground">
            {rating ? `${rating} of 5` : "Select a rating"}
          </span>
        </div>
      </fieldset>

      <div className="mt-4">
        <label
          htmlFor="review-comment"
          className="text-sm font-semibold text-ink"
        >
          Your review
        </label>
        <Textarea
          id="review-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          maxLength={600}
          rows={4}
          placeholder="How is the item's condition, quality, and value?"
          className="mt-1.5 bg-white"
        />
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <p aria-live="polite" className="mt-3 text-sm font-medium text-brand">
        {status}
      </p>

      <Button
        type="submit"
        disabled={submitting}
        className="mt-2 h-10 rounded-lg bg-brand px-5 text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark disabled:opacity-60"
      >
        {submitting ? "Submitting…" : "Submit review"}
      </Button>
    </form>
  );
}

function ReviewSummaryCard({ summary }: { summary: ReviewSummary }) {
  return (
    <div className="rounded-2xl bg-[#f5f6f8] p-6">
      <div className="flex items-end gap-3">
        <p className="text-5xl font-bold tracking-[-0.03em] text-ink">
          {summary.average.toFixed(1)}
        </p>
        <div className="pb-1">
          <RatingStars value={summary.average} />
          <p className="mt-1 text-xs text-muted-foreground">
            {summary.count} {summary.count === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>

      <ul className="mt-6 space-y-2">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = summary.distribution[star as StarRating];
          const percent = summary.count
            ? Math.round((count / summary.count) * 100)
            : 0;

          return (
            <li key={star} className="flex items-center gap-3 text-xs">
              <span className="w-3 text-right font-medium text-ink">
                {star}
              </span>
              <Star
                aria-hidden="true"
                className="size-3.5 fill-[#f5b301] text-[#f5b301]"
              />
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                <span
                  className="block h-full rounded-full bg-[#f5b301]"
                  style={{ width: `${percent}%` }}
                />
              </span>
              <span className="w-6 text-right text-muted-foreground">
                {count}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ReviewItem({ review }: { review: Review }) {
  const name = review.reviewerName || "Bechedaw user";

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand"
        >
          {name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{name}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <RatingStars value={review.rating} />
            <p className="text-xs text-muted-foreground">
              {DATE_FORMAT.format(new Date(review.createdAt))}
            </p>
          </div>
        </div>
      </div>

      {review.comment ? (
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {review.comment}
        </p>
      ) : null}
    </li>
  );
}

function ReviewSignIn() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h3 className="text-lg font-bold tracking-[-0.02em] text-ink">
        Write a review
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Only signed-in users can rate or review this item.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          render={<Link href="/sign-in" />}
          className="h-10 rounded-lg bg-brand px-5 text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
        >
          Sign in
        </Button>
      </div>
    </div>
  );
}

/**
 * Ratings and reviews section for the listing details page.
 * Initial reviews are fetched on the server; new reviews are posted to the
 * backend review API.
 */
function ListingReviews({
  listingId,
  initialReviews,
}: {
  listingId: string;
  initialReviews: Review[];
}) {
  const { data: session, isPending } = useSession();
  const [reviews, setReviews] = React.useState(initialReviews);

  const summary = React.useMemo(() => summarizeReviews(reviews), [reviews]);

  function handleCreated(review: Review) {
    setReviews((current) => [review, ...current]);
  }

  return (
    <section
      aria-labelledby="reviews-heading"
      className="mt-12 border-t border-slate-200 pt-10"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="reviews-heading"
          className="text-xl font-bold tracking-[-0.025em] text-ink sm:text-2xl"
        >
          Ratings &amp; Reviews
        </h2>
        {summary.count > 0 ? (
          <p className="text-sm text-muted-foreground">
            {summary.average.toFixed(1)} out of 5 from {summary.count}{" "}
            {summary.count === 1 ? "review" : "reviews"}
          </p>
        ) : null}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:items-start">
        <ReviewSummaryCard summary={summary} />

        <div className="min-w-0">
          {session ? (
            <ReviewForm listingId={listingId} onCreated={handleCreated} />
          ) : isPending ? (
            <div
              aria-hidden="true"
              className="h-[330px] animate-pulse rounded-2xl bg-[#f5f6f8]"
            />
          ) : (
            <ReviewSignIn />
          )}

          <div className="mt-8">
            <h3 className="text-base font-bold text-ink">Buyer reviews</h3>

            {reviews.length === 0 ? (
              <p className="mt-4 rounded-xl bg-[#f5f6f8] px-4 py-6 text-sm text-muted-foreground">
                No reviews yet. Be the first to review this item.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {reviews.map((review) => (
                  <ReviewItem key={review.id} review={review} />
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export { ListingReviews };
