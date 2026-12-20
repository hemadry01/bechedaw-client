import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

/** Read-only 1-5 star display. */
function RatingStars({
  value,
  starClassName,
}: {
  value: number;
  starClassName?: string;
}) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={`Rated ${value.toFixed(1)} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={cn(
            "size-4",
            starClassName,
            star <= Math.round(value)
              ? "fill-[#f5b301] text-[#f5b301]"
              : "text-slate-300"
          )}
        />
      ))}
    </span>
  );
}

export { RatingStars };
