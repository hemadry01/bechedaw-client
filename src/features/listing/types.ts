/** Shape returned by the backend `GET /api/v1/listings` endpoint. */
export type ApiListing = {
  _id: string;
  title: string;
  description?: string;
  images?: string[];
  price: number;
  categoryId?: string;
  condition?: string;
  location?: string;
  sellerId?: string;
  status?: string;
  isFeatured?: boolean;
  views?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type Listing = {
  id: string;
  title: string;
  description?: string;
  /** First usable image URL from the backend, when available. */
  image?: string;
  /** All usable image URLs from the backend, when available. */
  images?: string[];
  price: number;
  categoryId?: string;
  condition?: string;
  location?: string;
  status?: string;
  isFeatured?: boolean;
  /** Number of times the listing has been viewed. */
  views?: number;
  createdAt?: string;
};

/** Statuses the admin status endpoint accepts. */
export type AdminListingStatus = "approved" | "rejected" | "sold";
