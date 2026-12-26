import { toCategory } from "./mappers";
import type { ApiCategory, Category, CategoryInput } from "./types";

type ApiPayload<T> = {
  success?: boolean;
  message?: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    hasNextPage?: boolean;
  };
};

/** Page size used when walking the paginated categories endpoint. */
const CATEGORY_FETCH_LIMIT = 100;

const NETWORK_ERROR =
  "Unable to reach the category service. Please try again.";

async function readPayload<T>(response: Response): Promise<ApiPayload<T>> {
  return (await response.json().catch(() => ({}))) as ApiPayload<T>;
}

/**
 * Client-side category API. Requests go through the app's `/api/categories`
 * route handlers, which proxy the Bechedaw API and enforce the admin role for
 * mutations.
 */

/**
 * Returns every category, including inactive ones (admin view).
 * Walks the paginated `/api/categories` endpoint until every page is loaded.
 */
export async function fetchAllCategories(): Promise<{
  categories: Category[];
  error?: string;
}> {
  try {
    const categories: Category[] = [];
    let page = 1;

    for (;;) {
      const response = await fetch(
        `/api/categories?page=${page}&limit=${CATEGORY_FETCH_LIMIT}`,
        { cache: "no-store" }
      );
      const payload = await readPayload<ApiCategory[]>(response);

      if (!response.ok || payload.success === false) {
        return {
          categories: [],
          error: payload.message ?? "Could not load categories.",
        };
      }

      const batch = (payload.data ?? [])
        .filter((category) => category?._id && category?.name)
        .map(toCategory);

      categories.push(...batch);

      if (!payload.meta?.hasNextPage || batch.length === 0) break;

      page += 1;
    }

    return { categories };
  } catch {
    return { categories: [], error: NETWORK_ERROR };
  }
}

/** Creates a category (admin only). */
export async function createCategory(
  values: CategoryInput
): Promise<{ error?: string }> {
  return mutate("/api/categories", {
    method: "POST",
    body: JSON.stringify(values),
  });
}

/** Updates a category's name, description or image (admin only). */
export async function updateCategory(
  id: string,
  values: CategoryInput
): Promise<{ error?: string }> {
  return mutate(`/api/categories/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(values),
  });
}

/** Activates or deactivates a category (admin only). */
export async function setCategoryActive(
  id: string,
  isActive: boolean
): Promise<{ error?: string }> {
  return mutate(`/api/categories/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

/** Deletes a category (admin only). */
export async function deleteCategory(id: string): Promise<{ error?: string }> {
  return mutate(`/api/categories/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

async function mutate(
  url: string,
  init: { method: string; body?: string }
): Promise<{ error?: string }> {
  try {
    const response = await fetch(url, {
      method: init.method,
      headers: init.body ? { "Content-Type": "application/json" } : undefined,
      body: init.body,
    });
    const payload = await readPayload<unknown>(response);

    if (!response.ok || payload.success === false) {
      return {
        error: payload.message ?? "Could not update the category.",
      };
    }

    return {};
  } catch {
    return { error: NETWORK_ERROR };
  }
}
