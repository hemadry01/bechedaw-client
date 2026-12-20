"use client";

import * as React from "react";
import { Package } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Renders a listing image and falls back to a placeholder when the URL is
 * missing or fails to load (the backend currently returns placeholder URLs).
 */
function ListingImage({
  src,
  alt,
  fallbackClassName,
  fallbackLabel,
}: {
  src?: string;
  alt: string;
  /** Extra classes for the placeholder shown when the image is unavailable. */
  fallbackClassName?: string;
  /** Optional caption shown under the placeholder icon. */
  fallbackLabel?: string;
}) {
  const imageRef = React.useRef<HTMLImageElement>(null);
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const failed = Boolean(src) && failedSrc === src;

  // A broken image can finish loading before hydration attaches onError,
  // so also check the element once it mounts (and whenever the src changes).
  React.useEffect(() => {
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth === 0) {
      setFailedSrc(src ?? null);
    }
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex size-full flex-col items-center justify-center gap-3 bg-[#f5f6f8] text-slate-300",
          fallbackClassName
        )}
        aria-hidden="true"
      >
        <Package className="size-10" />
        {fallbackLabel ? (
          <span className="text-sm font-bold tracking-[0.14em] uppercase">
            {fallbackLabel}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imageRef}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

export { ListingImage };
