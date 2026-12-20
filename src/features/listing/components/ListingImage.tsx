"use client";

import * as React from "react";
import { Package } from "lucide-react";

/**
 * Renders a listing image and falls back to a placeholder when the URL is
 * missing or fails to load (the backend currently returns placeholder URLs).
 */
function ListingImage({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <div
        className="flex size-full items-center justify-center bg-[#f5f6f8] text-slate-300"
        aria-hidden="true"
      >
        <Package className="size-10" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

export { ListingImage };
