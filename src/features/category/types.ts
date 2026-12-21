/** Shape returned by the backend `GET /api/v1/categories` endpoint. */
export type ApiCategory = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  isActive?: boolean;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  /** Image URL from the backend, when available. */
  image?: string;
  /**
   * Emoji placeholder for the static design.
   * Replace with the image URL once the backend provides one.
   */
  icon: string;
  /** Whether the category is visible on the public marketplace. */
  isActive: boolean;
};

/** Editable fields accepted by the category create/update endpoints. */
export type CategoryInput = {
  name: string;
  description?: string;
  image?: string;
};
