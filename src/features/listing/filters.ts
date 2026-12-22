import type { Listing } from "./types";

/** Lowest price selectable in the Browse Listings price filter. */
export const PRICE_MIN = 0;
/** Highest price selectable in the Browse Listings price filter. */
export const PRICE_MAX = 100_000;
/** Step used by the price range slider. */
export const PRICE_STEP = 1_000;

/** Conditions offered by the filter panel (backend condition values). */
export const CONDITION_OPTIONS = [
  { value: "new", label: "New" },
  { value: "used", label: "Used" },
] as const;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
] as const;

/** Filters applied to the Browse Listings page, mirrored in the URL. */
export type ListingFilters = {
  /** Search keyword from the navbar search field. */
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  /** Selected condition values, e.g. `["used"]`. */
  condition?: string[];
  location?: string;
  sort?: string;
};

export type ListingSearchParams = Record<
  string,
  string | string[] | undefined
>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function toNumber(value: string | undefined) {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** Reads known condition values from a comma-separated URL param. */
function parseConditions(value: string | undefined) {
  if (!value) {
    return undefined;
  }

  const allowed = new Set<string>(CONDITION_OPTIONS.map((option) => option.value));
  const conditions = [...new Set(value.split(","))].filter((condition) =>
    allowed.has(condition)
  );

  return conditions.length ? conditions : undefined;
}

/** Reads the Browse Listings filters from the URL search params. */
export function parseListingFilters(
  params: ListingSearchParams
): ListingFilters {
  return {
    q: firstValue(params.q)?.trim() || undefined,
    category: firstValue(params.category) || undefined,
    minPrice: toNumber(firstValue(params.minPrice)),
    maxPrice: toNumber(firstValue(params.maxPrice)),
    condition: parseConditions(firstValue(params.condition)),
    location: firstValue(params.location) || undefined,
    sort: firstValue(params.sort) || "newest",
  };
}

/** Serializes filters back into a query string (without the leading `?`). */
export function toListingQueryString(filters: ListingFilters): string {
  const params = new URLSearchParams();

  if (filters.q) {
    params.set("q", filters.q);
  }
  if (filters.sort && filters.sort !== "newest") {
    params.set("sort", filters.sort);
  }
  if (filters.category) {
    params.set("category", filters.category);
  }
  if (filters.minPrice !== undefined) {
    params.set("minPrice", String(filters.minPrice));
  }
  if (filters.maxPrice !== undefined) {
    params.set("maxPrice", String(filters.maxPrice));
  }
  if (filters.condition?.length) {
    params.set("condition", filters.condition.join(","));
  }
  if (filters.location) {
    params.set("location", filters.location);
  }

  return params.toString();
}

/** Whether the user narrowed the results with search or the filter panel. */
export function hasActiveFilters(filters: ListingFilters): boolean {
  return Boolean(
    filters.q ||
      filters.category ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined ||
      filters.condition?.length ||
      filters.location
  );
}

function timestamp(listing: Listing) {
  const time = listing.createdAt ? Date.parse(listing.createdAt) : Number.NaN;
  return Number.isNaN(time) ? 0 : time;
}

/**
 * Whether a listing may appear in the public storefront.
 * Pending and rejected listings stay visible only to their seller (dashboard)
 * and to admins.
 */
export function isPublicListing(listing: { status?: string }): boolean {
  return listing.status !== "pending" && listing.status !== "rejected";
}

/**
 * Pins featured listings to the top of a feed.
 * The sort is stable, so each group keeps the incoming order.
 */
export function sortFeaturedFirst<T extends { isFeatured?: boolean }>(
  listings: T[]
): T[] {
  return [...listings].sort(
    (a, b) => Number(b.isFeatured === true) - Number(a.isFeatured === true)
  );
}

/** Sorts listings for the Browse Listings sort control. */
export function sortListings(listings: Listing[], sort = "newest") {
  const sorted = [...listings];

  switch (sort) {
    case "oldest":
      return sorted.sort((a, b) => timestamp(a) - timestamp(b));
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    default:
      return sorted.sort((a, b) => timestamp(b) - timestamp(a));
  }
}
