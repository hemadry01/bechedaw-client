/** Listing snapshot embedded in each wishlist item by the backend. */
export type WishlistListing = {
  id: string;
  title: string;
  price: number;
  image?: string;
  images?: string[];
  condition?: string;
  location?: string;
  status?: string;
};

/** One saved listing, normalized for the UI. */
export type WishlistItem = {
  /** Wishlist document id. */
  id: string;
  listingId: string;
  /** Missing when the listing has been deleted. */
  listing?: WishlistListing;
  /** ISO timestamp. */
  createdAt: string;
};

/**
 * Shape returned by the backend wishlist API.
 * Ids are hex strings and dates are ISO timestamps once serialized.
 */
export type ApiWishlistItem = {
  _id?: string;
  userId?: string;
  listingId?: string;
  createdAt?: string;
  updatedAt?: string;
  listing?: {
    _id?: string;
    title?: string;
    price?: number;
    images?: string[];
    condition?: string;
    location?: string;
    status?: string;
    sellerId?: string;
  } | null;
};
