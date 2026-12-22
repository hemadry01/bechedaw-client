import type { ApiWishlistItem, WishlistItem } from "./types";

/**
 * Normalizes a backend wishlist item.
 * Returns null for malformed rows so the page never renders broken entries.
 */
export function toWishlistItem(api: ApiWishlistItem): WishlistItem | null {
  if (!api?._id || !api.listingId) return null;

  const listing = api.listing;
  const images = listing?.images?.filter((image) => image?.trim());
  const price = Number(listing?.price);

  return {
    id: api._id,
    listingId: api.listingId,
    createdAt: api.createdAt ?? new Date(0).toISOString(),
    listing:
      listing && listing.title
        ? {
            id: String(listing._id ?? api.listingId),
            title: listing.title,
            price: Number.isFinite(price) ? price : 0,
            image: images?.[0],
            images: images?.length ? images : undefined,
            condition: listing.condition,
            location: listing.location,
            status: listing.status,
          }
        : undefined,
  };
}
