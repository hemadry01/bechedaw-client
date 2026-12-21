import type { ApiListing, Listing } from "./types";

/** Normalizes a backend listing for the UI. */
export function toListing({
  _id,
  title,
  description,
  images,
  price,
  categoryId,
  condition,
  location,
  status,
  isFeatured,
  views,
  createdAt,
}: ApiListing): Listing {
  const usableImages = images?.filter((image) => image?.trim());

  return {
    id: _id,
    title,
    description,
    image: usableImages?.[0],
    images: usableImages?.length ? usableImages : undefined,
    price: Number.isFinite(price) ? price : 0,
    categoryId,
    condition,
    location,
    status,
    isFeatured: isFeatured === true,
    views: Number.isFinite(views) ? views : 0,
    createdAt,
  };
}
