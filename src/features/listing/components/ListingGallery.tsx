"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ListingImage } from "./ListingImage";

/** Number of placeholder tiles shown when a listing has no images. */
const PLACEHOLDER_COUNT = 3;

function imageLabel(index: number) {
  return `Image ${String(index + 1).padStart(2, "0")}`;
}

/**
 * Product gallery for the listing details page: one large preview plus
 * selectable thumbnails. Falls back to the static design when the backend
 * has no images for the listing.
 */
function ListingGallery({
  images,
  title,
  condition,
}: {
  images?: string[];
  title: string;
  /** Condition tag overlaid on the main image, e.g. `used`. */
  condition?: string;
}) {
  const [selected, setSelected] = React.useState(0);

  const gallery = images ?? [];
  const hasImages = gallery.length > 0;
  const active = hasImages ? gallery[Math.min(selected, gallery.length - 1)] : undefined;

  return (
    <div>
      <div className="relative aspect-[10/9] w-full overflow-hidden rounded-2xl bg-[#e8f1fb]">
        <ListingImage
          src={active}
          alt={active ? `${title} – ${imageLabel(selected)}` : title}
          fallbackClassName="bg-[#e8f1fb]"
          fallbackLabel="Product image"
        />

        {condition ? (
          <Badge className="absolute top-4 left-4 z-10 h-auto bg-brand px-3 py-1 text-[11px] font-semibold text-brand-foreground capitalize shadow-sm">
            {condition}
          </Badge>
        ) : null}
      </div>

      <div
        className="mt-4 grid grid-cols-3 gap-3"
        role="group"
        aria-label="Product images"
      >
        {(hasImages
          ? gallery
          : Array.from({ length: PLACEHOLDER_COUNT }, () => undefined)
        ).map((src, index) => {
          const isSelected = hasImages && selected === index;

          return (
            <button
              key={index}
              type="button"
              disabled={!hasImages}
              aria-pressed={hasImages ? isSelected : undefined}
              aria-label={
                hasImages ? `Show ${imageLabel(index)}` : imageLabel(index)
              }
              onClick={() => setSelected(index)}
              className={cn(
                "flex h-20 items-center justify-center overflow-hidden rounded-xl border bg-white text-xs font-semibold text-slate-500 shadow-sm transition-colors outline-none",
                hasImages
                  ? "cursor-pointer hover:border-brand/60 focus-visible:ring-3 focus-visible:ring-brand/25"
                  : "cursor-default",
                isSelected ? "border-brand ring-2 ring-brand/20" : "border-slate-200"
              )}
            >
              {src ? (
                <ListingImage
                  src={src}
                  alt=""
                  fallbackClassName="bg-white"
                />
              ) : (
                imageLabel(index)
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export { ListingGallery };
