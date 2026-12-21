/** Shape returned by the backend review API. */
export type ApiReview = {
  _id: string;
  listingId: string;
  reviewerId?: string;
  reviewerName?: string | null;
  rating?: number | null;
  comment?: string | null;
  createdAt?: string;
  updatedAt?: string;
  /** Listing title joined by the admin reviews route, when available. */
  listingTitle?: string;
};

/** 1-5 star rating. */
export type StarRating = 1 | 2 | 3 | 4 | 5;

/** A product review, normalized for the UI. */
export type Review = {
  id: string;
  listingId: string;
  /** Title of the reviewed listing, when the admin API could join it. */
  listingTitle?: string;
  reviewerName?: string;
  rating: StarRating;
  comment?: string;
  /** ISO timestamp. */
  createdAt: string;
  /** ISO timestamp of the last edit, when the review was updated. */
  updatedAt?: string;
};
