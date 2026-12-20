"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Star, TriangleAlert } from "lucide-react";

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchMyReviews } from "../client";
import { summarizeReviews } from "../summary";
import type { Review } from "../types";
import { RatingStars } from "./RatingStars";

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function MyReviewCard({ review }: { review: Review }) {
  return (
    <Card className="rounded-2xl py-5 ring-hairline">
      <CardContent className="flex flex-col gap-3 px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <RatingStars value={review.rating} />
            <Badge className="rounded-full bg-teal-soft px-2.5 text-xs font-semibold text-teal">
              {review.rating.toFixed(1)}
            </Badge>
          </div>
          <time
            dateTime={review.createdAt}
            className="text-xs text-subtle"
          >
            {DATE_FORMAT.format(new Date(review.createdAt))}
          </time>
        </div>

        {review.comment ? (
          <p className="text-sm leading-6 text-subtle">{review.comment}</p>
        ) : (
          <p className="text-sm text-subtle italic">No comment was added.</p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
          <span className="text-xs text-subtle">
            Listing #{review.listingId.slice(-6)}
          </span>
          <Link
            href={`/listings/${review.listingId}`}
            className="inline-flex items-center gap-1 rounded text-xs font-semibold text-teal outline-none hover:underline focus-visible:ring-3 focus-visible:ring-teal/25"
          >
            View listing
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function MyReviewsSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      {[0, 1, 2].map((key) => (
        <Card key={key} className="rounded-2xl py-5 ring-hairline">
          <CardContent className="flex flex-col gap-3 px-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-2/3" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function MyReviewsEmpty() {
  return (
    <Card className="rounded-[18px] py-10 ring-hairline">
      <Empty>
        <EmptyHeader>
          <EmptyMedia
            variant="icon"
            className="size-12 rounded-full bg-teal-soft text-teal [&_svg:not([class*='size-'])]:size-5"
          >
            <Star aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle className="text-base font-bold text-workspace">
            No reviews yet
          </EmptyTitle>
          <EmptyDescription>
            Once you review a product from a completed order, it will appear
            here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </Card>
  );
}

/**
 * The signed-in user's reviews. Fetched from `/api/reviews/my-reviews`, which
 * forwards the session user id to the backend review API.
 */
function MyReviews() {
  const [reviews, setReviews] = React.useState<Review[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [attempt, setAttempt] = React.useState(0);

  React.useEffect(() => {
    let cancelled = false;

    fetchMyReviews()
      .then((data) => {
        if (!cancelled) setReviews(data);
      })
      .catch((fetchError: unknown) => {
        if (!cancelled) {
          setError(
            fetchError instanceof Error
              ? fetchError.message
              : "Your reviews could not be loaded."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  function handleRetry() {
    setReviews(null);
    setError(null);
    setAttempt((value) => value + 1);
  }

  if (error) {
    return (
      <Alert variant="destructive" className="rounded-2xl border-hairline bg-white px-4 py-3">
        <TriangleAlert aria-hidden="true" />
        <AlertTitle>Could not load your reviews</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
        <AlertAction>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRetry}
            className="h-8 rounded-lg border-hairline bg-white text-xs font-semibold text-workspace hover:bg-teal-soft"
          >
            Try again
          </Button>
        </AlertAction>
      </Alert>
    );
  }

  if (reviews === null) {
    return <MyReviewsSkeleton />;
  }

  if (reviews.length === 0) {
    return <MyReviewsEmpty />;
  }

  const summary = summarizeReviews(reviews);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-workspace">
          {summary.count} {summary.count === 1 ? "review" : "reviews"}
        </p>
        <div className="flex items-center gap-2">
          <RatingStars value={summary.average} />
          <span className="text-sm font-semibold text-workspace">
            {summary.average.toFixed(1)}
          </span>
        </div>
      </div>

      {reviews.map((review) => (
        <MyReviewCard key={review.id} review={review} />
      ))}
    </div>
  );
}

export { MyReviews };
