/**
 * Roles the Listing Create UI is designed for. Phase 1 only previews them;
 * the signed-in role is applied once auth is wired in Phase 2.
 */
export type ListingCreateRole = "SELL" | "ADMIN";

/** Backend condition values used by the listings API. */
export type ListingCondition = "new" | "used" | "";

/** Editable fields of the listing draft (everything except images). */
export type ListingDraft = {
  title: string;
  description: string;
  price: string;
  category: string;
  condition: ListingCondition;
  location: string;
  /** Admin only: the seller account the listing belongs to. */
  sellerId: string;
};

/** A selected image, uploaded to imgbb before the listing is submitted. */
export type ListingImageDraft = {
  id: string;
  name: string;
  /** File size in bytes. */
  size: number;
  /** Local object URL while uploading, then the public imgbb URL. */
  url: string;
  /** True until the imgbb upload finishes. */
  uploading?: boolean;
};

/** Full form state handed to validation and the live preview. */
export type ListingFormValues = ListingDraft & {
  images: ListingImageDraft[];
};

export type ListingFieldName = keyof ListingFormValues;

export type ListingFieldErrors = Partial<Record<ListingFieldName, string>>;
