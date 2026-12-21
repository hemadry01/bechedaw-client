"use client";

import * as React from "react";
import { Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { updateReview } from "../client";
import type { Review, StarRating } from "../types";

const STARS = [1, 2, 3, 4, 5] as const;

type ReviewFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Review being edited, or null when the dialog is closed. */
  review: Review | null;
  /** Called after a successful save so the list can refresh. */
  onSaved: () => Promise<void> | void;
};

function ReviewForm({
  review,
  onSaved,
  onClose,
}: {
  review: Review;
  onSaved: () => Promise<void> | void;
  onClose: () => void;
}) {
  const [rating, setRating] = React.useState<StarRating>(review.rating);
  const [comment, setComment] = React.useState(review.comment ?? "");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSaving(true);
    setFormError(null);

    const result = await updateReview(review.id, {
      rating,
      comment: comment.trim(),
    });

    setIsSaving(false);

    if (result.error) {
      setFormError(result.error);
      return;
    }

    await onSaved();
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel>Rating</FieldLabel>
          <div
            role="radiogroup"
            aria-label="Rating"
            className="flex items-center gap-1"
          >
            {STARS.map((star) => (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={rating === star}
                aria-label={`${star} star${star === 1 ? "" : "s"}`}
                onClick={() => setRating(star)}
                className="rounded-md p-1 outline-none transition-colors hover:bg-amber-50 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Star
                  aria-hidden="true"
                  className={cn(
                    "size-6",
                    star <= rating
                      ? "fill-[#f5b301] text-[#f5b301]"
                      : "text-slate-300"
                  )}
                />
              </button>
            ))}
            <span className="ml-1 text-sm font-semibold text-workspace">
              {rating}/5
            </span>
          </div>
        </Field>

        <Field>
          <FieldLabel htmlFor="review-comment">Comment</FieldLabel>
          <Textarea
            id="review-comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="What did the reviewer say?"
            rows={4}
          />
        </Field>

        {formError ? (
          <p role="alert" className="text-sm font-normal text-destructive">
            {formError}
          </p>
        ) : null}
      </FieldGroup>

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSaving}
          className="gap-2 bg-teal text-white hover:bg-teal/90"
        >
          {isSaving ? <Spinner className="size-4" /> : null}
          Save changes
        </Button>
      </div>
    </form>
  );
}

/** Admin dialog for editing a review's rating and comment. */
function ReviewFormDialog({
  open,
  onOpenChange,
  review,
  onSaved,
}: ReviewFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit review</DialogTitle>
          <DialogDescription>
            Update the rating or comment shown on the listing page.
          </DialogDescription>
        </DialogHeader>

        {open && review ? (
          // Remount the form per review so its fields start from the row values.
          <ReviewForm
            key={review.id}
            review={review}
            onSaved={onSaved}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export { ReviewFormDialog };
