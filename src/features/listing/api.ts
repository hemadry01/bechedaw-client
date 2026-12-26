import {
  isPublicListing,
  sortFeaturedFirst,
  sortListings,
  type ListingFilters,
} from "./filters";
import { toListing } from "./mappers";
import type { ApiListing, Listing } from "./types";

const API_BASE_URL = process.env.BASE_URL;

type ListingsResponse = {
  data?: ApiListing[];
  meta?: {
    hasNextPage?: boolean;
  };
};

async function fetchListingsPage(url: string): Promise<{
  listings: Listing[];
  hasNextPage: boolean;
}> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch listings: ${response.status} ${response.statusText}`
    );
  }

  const payload: ApiListing[] | ListingsResponse = await response.json();
  const rawListings = Array.isArray(payload) ? payload : (payload.data ?? []);
  const listings = rawListings
    .filter((listing) => listing?._id && listing?.title)
    .map(toListing);
  const hasNextPage = Array.isArray(payload)
    ? false
    : (payload.meta?.hasNextPage ?? rawListings.length >= 100);

  return { listings, hasNextPage };
}

async function fetchListings(url: string): Promise<Listing[]> {
  return (await fetchListingsPage(url)).listings;
}

/**
 * Walks every page of a listings endpoint (max 100 per page).
 * Appends `page`/`limit` to the URL, preserving any existing query.
 */
async function fetchAllListingPages(baseUrl: string): Promise<Listing[]> {
  const pageSize = 100;
  const listings: Listing[] = [];
  let page = 1;

  for (;;) {
    const separator = baseUrl.includes("?") ? "&" : "?";
    const result = await fetchListingsPage(
      `${baseUrl}${separator}page=${page}&limit=${pageSize}`
    );

    listings.push(...result.listings);

    if (!result.hasNextPage || result.listings.length === 0) break;

    page += 1;
  }

  return listings;
}

/** Walks every page of the listings API (max 100 per page). */
async function fetchAllListings(): Promise<Listing[]> {
  return fetchAllListingPages(`${API_BASE_URL}/api/v1/listings`);
}

/** Applies the storefront rules: hide unpublished listings, featured first. */
function toStorefront(listings: Listing[]): Listing[] {
  return sortFeaturedFirst(listings.filter(isPublicListing));
}

type GetListingsOptions = {
  /** Maximum number of listings to return. */
  limit?: number;
  /** Include pending/rejected listings (admin dashboards only). */
  includeUnpublished?: boolean;
};

/**
 * Fetches all listings from the Bechedaw API.
 * Public feeds hide pending/rejected listings and show featured ones first;
 * admin views opt out with `includeUnpublished`.
 * Intentionally uncached: listing pages stream fresh data on every request.
 */
export async function getListings({
  limit,
  includeUnpublished = false,
}: GetListingsOptions = {}): Promise<Listing[]> {
  const listings = await fetchAllListings();
  // The limit is applied after filtering so unpublished rows never eat slots.
  const visible = includeUnpublished ? listings : toStorefront(listings);

  return limit === undefined ? visible : visible.slice(0, limit);
}

/** Fetches the listings matching a keyword from the search endpoint. */
export async function searchListings(keyword: string): Promise<Listing[]> {
  const listings = await fetchAllListingPages(
    `${API_BASE_URL}/api/v1/listings/search?keyword=${encodeURIComponent(keyword)}`
  );

  return toStorefront(listings);
}

/**
 * Fetches the featured listings from the dedicated endpoint.
 * The backend already returns approved, featured listings only; the
 * storefront rules are applied again so the section stays consistent.
 */
export async function getFeaturedListings(limit?: number): Promise<Listing[]> {
  const listings = await fetchListings(
    `${API_BASE_URL}/api/v1/listings/featured`
  );
  const storefront = toStorefront(listings);

  return limit === undefined ? storefront : storefront.slice(0, limit);
}

/**
 * Fetches a single listing by id.
 * Returns null when the API has no listing for the id (404, or 400 for a
 * malformed id), so the page can render a not-found response.
 */
export async function getListingById(id: string): Promise<Listing | null> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/listings/${encodeURIComponent(id)}`,
    { headers: { Accept: "application/json" } }
  );

  if (response.status === 400 || response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Failed to fetch listing: ${response.status} ${response.statusText}`
    );
  }

  const payload: ListingsResponse | { data?: ApiListing } =
    await response.json();
  const listing = Array.isArray(payload) ? payload[0] : payload.data;

  return listing?._id && listing.title ? toListing(listing) : null;
}

/** Builds the `GET /api/v1/listings/filter` URL for one condition value. */
function toFilterUrl(filters: ListingFilters, condition?: string) {
  const params = new URLSearchParams();

  if (filters.minPrice !== undefined) {
    params.set("minPrice", String(filters.minPrice));
  }
  if (filters.maxPrice !== undefined) {
    params.set("maxPrice", String(filters.maxPrice));
  }
  if (condition) {
    params.set("condition", condition);
  }
  if (filters.location) {
    params.set("location", filters.location);
  }

  const search = params.toString();

  return `${API_BASE_URL}/api/v1/listings/filter${search ? `?${search}` : ""}`;
}

/**
 * Fetches the listings matching the Browse Listings filters from the API
 * filter endpoint.
 *
 * When a search keyword is present the search endpoint provides the matches
 * and the remaining filters are applied in memory (the search endpoint only
 * understands the keyword). Otherwise the endpoint accepts a single condition
 * value, so each selected condition is requested separately and the results
 * are merged. Category and sort are applied after fetching because the
 * endpoint supports neither.
 */
export async function getFilteredListings(
  filters: ListingFilters
): Promise<Listing[]> {
  if (filters.q) {
    const matches = await searchListings(filters.q);
    const conditions = new Set(filters.condition ?? []);

    const narrowed = matches.filter((listing) => {
      if (filters.category && listing.categoryId !== filters.category) {
        return false;
      }
      if (filters.minPrice !== undefined && listing.price < filters.minPrice) {
        return false;
      }
      if (filters.maxPrice !== undefined && listing.price > filters.maxPrice) {
        return false;
      }
      if (conditions.size && !conditions.has(listing.condition ?? "")) {
        return false;
      }
      if (filters.location && listing.location !== filters.location) {
        return false;
      }

      return true;
    });

    return sortFeaturedFirst(sortListings(narrowed, filters.sort));
  }

  const conditions = filters.condition?.length
    ? [...new Set(filters.condition)]
    : [undefined];

  const responses = await Promise.all(
    conditions.map((condition) =>
      fetchAllListingPages(toFilterUrl(filters, condition))
    )
  );

  const listings = [
    ...new Map(
      responses.flat().map((listing) => [listing.id, listing])
    ).values(),
  ].filter(isPublicListing);

  const byCategory = filters.category
    ? listings.filter((listing) => listing.categoryId === filters.category)
    : listings;

  return sortFeaturedFirst(sortListings(byCategory, filters.sort));
}

/** Fetches the listings that belong to a category. */
export async function getListingsByCategory(
  categoryId: string
): Promise<Listing[]> {
  const listings = await getListings();

  return listings.filter((listing) => listing.categoryId === categoryId);
}
