import { LISTING_DESCRIPTION_MAX, LISTING_TITLE_MAX } from "./data";
import type {
  ListingDraft,
  ListingFieldErrors,
  ListingFormValues,
} from "./types";

/** Minimum characters that make a title useful. */
const TITLE_MIN = 5;
/** Minimum characters that make a description useful. */
const DESCRIPTION_MIN = 20;

export const EMPTY_LISTING_DRAFT: ListingDraft = {
  title: "",
  description: "",
  price: "",
  category: "",
  condition: "",
  location: "",
  sellerId: "",
};

/** Validates a single text field while the user types or blurs it. */
export function validateListingField(
  field: keyof ListingDraft,
  values: ListingDraft
): string | undefined {
  switch (field) {
    case "title": {
      const value = values.title.trim();
      if (!value) return "Listing title is required.";
      if (value.length < TITLE_MIN) {
        return `Title must be at least ${TITLE_MIN} characters.`;
      }
      if (value.length > LISTING_TITLE_MAX) {
        return `Title must be ${LISTING_TITLE_MAX} characters or fewer.`;
      }
      return undefined;
    }
    case "description": {
      const value = values.description.trim();
      if (!value) return "Description is required.";
      if (value.length < DESCRIPTION_MIN) {
        return `Description must be at least ${DESCRIPTION_MIN} characters.`;
      }
      if (value.length > LISTING_DESCRIPTION_MAX) {
        return `Description must be ${LISTING_DESCRIPTION_MAX} characters or fewer.`;
      }
      return undefined;
    }
    case "price": {
      const value = values.price.trim();
      if (!value) return "Price is required.";
      const amount = Number(value);
      if (!Number.isFinite(amount)) return "Enter a valid price.";
      if (amount <= 0) return "Price must be greater than 0.";
      return undefined;
    }
    case "category":
      return values.category ? undefined : "Choose a category for this listing.";
    case "condition":
      return values.condition
        ? undefined
        : "Choose whether the item is new or used.";
    case "location":
      return values.location.trim()
        ? undefined
        : "Add the area or city where the item is located.";
    case "sellerId":
      // Optional in the static admin preview; ownership rules arrive in Phase 2.
      return undefined;
  }
}

/** Validates the whole form, including the image selection. */
export function validateListing(
  values: ListingFormValues
): ListingFieldErrors {
  const errors: ListingFieldErrors = {};
  const fields = [
    "title",
    "description",
    "price",
    "category",
    "condition",
    "location",
  ] as const;

  for (const field of fields) {
    const message = validateListingField(field, values);
    if (message) errors[field] = message;
  }

  if (values.images.length === 0) {
    errors.images = "Add at least one photo of the item.";
  }

  return errors;
}
