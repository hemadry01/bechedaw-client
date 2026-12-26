import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

const LINK_BASE =
  "inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand/25";
const INACTIVE_LINK =
  "border-slate-200 bg-white text-ink hover:border-brand/50 hover:bg-brand-soft hover:text-brand";
const ACTIVE_LINK = "border-brand bg-brand text-white";
const DISABLED_LINK =
  "cursor-not-allowed border-slate-200 bg-white text-muted-foreground opacity-50";

type PageItem = number | "ellipsis";

/** Builds a compact page list with ellipses for large page counts. */
function getPageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);

  if (page <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  }

  if (page >= totalPages - 2) {
    pages.add(totalPages - 1);
    pages.add(totalPages - 2);
    pages.add(totalPages - 3);
  }

  const sorted = [...pages]
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);
  const items: PageItem[] = [];
  let previous = 0;

  for (const value of sorted) {
    if (previous > 0 && value - previous > 1) {
      items.push("ellipsis");
    }

    items.push(value);
    previous = value;
  }

  return items;
}

/**
 * Server-rendered pagination controls. Page links are built with `buildHref`
 * so callers can keep their filters and routing conventions.
 */
function PaginationNav({
  page,
  totalPages,
  buildHref,
  ariaLabel = "Pagination",
  className,
}: {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
  ariaLabel?: string;
  className?: string;
}) {
  if (totalPages <= 1) {
    return null;
  }

  const items = getPageItems(page, totalPages);

  return (
    <nav
      aria-label={ariaLabel}
      className={cn("mt-8 flex flex-col items-center gap-2", className)}
    >
      <ul className="flex flex-wrap items-center justify-center gap-1.5">
        <li>
          {page > 1 ? (
            <Link
              href={buildHref(page - 1)}
              rel="prev"
              aria-label="Go to previous page"
              className={cn(LINK_BASE, INACTIVE_LINK)}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Previous</span>
            </Link>
          ) : (
            <span
              aria-disabled="true"
              aria-label="Go to previous page"
              className={cn(LINK_BASE, DISABLED_LINK)}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Previous</span>
            </span>
          )}
        </li>

        {items.map((item, index) =>
          item === "ellipsis" ? (
            <li key={`ellipsis-${index}`} aria-hidden="true">
              <span className="inline-flex h-10 min-w-10 items-center justify-center px-1 text-sm font-semibold text-muted-foreground">
                …
              </span>
            </li>
          ) : item === page ? (
            <li key={item}>
              <span
                aria-current="page"
                className={cn(LINK_BASE, ACTIVE_LINK)}
              >
                {item}
              </span>
            </li>
          ) : (
            <li key={item}>
              <Link
                href={buildHref(item)}
                aria-label={`Go to page ${item}`}
                className={cn(LINK_BASE, INACTIVE_LINK)}
              >
                {item}
              </Link>
            </li>
          )
        )}

        <li>
          {page < totalPages ? (
            <Link
              href={buildHref(page + 1)}
              rel="next"
              aria-label="Go to next page"
              className={cn(LINK_BASE, INACTIVE_LINK)}
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              aria-label="Go to next page"
              className={cn(LINK_BASE, DISABLED_LINK)}
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="size-4" aria-hidden="true" />
            </span>
          )}
        </li>
      </ul>

      <p className="text-xs font-medium text-muted-foreground">
        Page {page} of {totalPages}
      </p>
    </nav>
  );
}

export { PaginationNav };
