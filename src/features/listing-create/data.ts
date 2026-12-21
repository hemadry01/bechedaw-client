/**
 * Static data for the Listing Create UI.
 *
 * Categories always come from the marketplace API. Locations and seller
 * accounts are still placeholders until the backend integration (Phase 2).
 */

import type { Category } from "@/features/category/types";

export const LISTING_TITLE_MAX = 80;
export const LISTING_DESCRIPTION_MAX = 1000;

export const MAX_LISTING_IMAGES = 6;
export const MAX_IMAGE_SIZE_MB = 5;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const IMAGE_ACCEPT = ACCEPTED_IMAGE_TYPES.join(",");

export type ListingOption = {
  value: string;
  label: string;
};

/** Maps the active categories from GET /api/v1/categories to select options. */
export function toListingCategoryOptions(
  categories: Category[]
): ListingOption[] {
  return categories.map((category) => ({
    value: category.id,
    label: category.name,
  }));
}

/** Condition choices shared with the listings API values. */
export const LISTING_CONDITION_OPTIONS = [
  {
    value: "new",
    label: "New",
    description: "Brand new, unused and in its original packaging.",
  },
  {
    value: "used",
    label: "Used",
    description: "Pre-owned and in working condition.",
  },
] as const;

/** Suggestions for the location input (free text is still allowed). */
export const LISTING_LOCATION_SUGGESTIONS = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Khulna",
  "Rajshahi",
  "Barishal",
  "Rangpur",
  "Mymensingh",
  "Gazipur",
  "Narayanganj",
];

/** Placeholder seller accounts for the admin variant of the form. */
export const LISTING_SELLER_OPTIONS: ListingOption[] = [
  { value: "seller-1", label: "Dhaka Vintage Finds" },
  { value: "seller-2", label: "Chattogram Tech Corner" },
  { value: "seller-3", label: "Sylhet Home Studio" },
];
