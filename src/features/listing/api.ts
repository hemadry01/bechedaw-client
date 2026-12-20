import type { ApiListing, Listing } from "./types";

const API_BASE_URL = process.env.BASE_URL;

type ListingsResponse = {
  data?: ApiListing[];
};

function toListing({
  _id,
  title,
  description,
  images,
  price,
  categoryId,
  condition,
  location,
  status,
  createdAt,
}: ApiListing): Listing {
  return {
    id: _id,
    title,
    description,
    image: images?.find((image) => image?.trim()) || undefined,
    price: Number.isFinite(price) ? price : 0,
    categoryId,
    condition,
    location,
    status,
    createdAt,
  };
}

type GetListingsOptions = {
  /** Maximum number of listings to return. */
  limit?: number;
};

/**
 * Fetches all listings from the Bechedaw API.
 * Intentionally uncached: listing pages stream fresh data on every request.
 */
export async function getListings({
  limit,
}: GetListingsOptions = {}): Promise<Listing[]> {
  const search = limit === undefined ? "" : `?limit=${limit}`;
  const response = await fetch(`${API_BASE_URL}/api/v1/listings${search}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch listings: ${response.status} ${response.statusText}`
    );
  }

  const payload: ApiListing[] | ListingsResponse = await response.json();
  const listings = Array.isArray(payload) ? payload : (payload.data ?? []);

  return listings
    .filter((listing) => listing?._id && listing?.title)
    .map(toListing);
}

/** Fetches the listings that belong to a category. */
export async function getListingsByCategory(
  categoryId: string
): Promise<Listing[]> {
  const listings = await getListings();

  return listings.filter((listing) => listing.categoryId === categoryId);
}
