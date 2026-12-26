import { toCategory } from "./mappers";
import type { ApiCategory, Category } from "./types";

const API_BASE_URL = process.env.BASE_URL;
/** Page size used when walking the paginated categories endpoint. */
const CATEGORY_FETCH_LIMIT = 100;

type CategoriesResponse = {
  data?: ApiCategory[];
  meta?: {
    hasNextPage?: boolean;
  };
};

async function fetchCategoryPage(url: string): Promise<{
  categories: Category[];
  hasNextPage: boolean;
}> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch categories: ${response.status} ${response.statusText}`
    );
  }

  const payload: ApiCategory[] | CategoriesResponse = await response.json();
  const rawCategories = Array.isArray(payload)
    ? payload
    : (payload.data ?? []);
  const categories = rawCategories
    .filter((category) => category?._id && category?.name)
    .map(toCategory);
  const hasNextPage = Array.isArray(payload)
    ? false
    : (payload.meta?.hasNextPage ?? rawCategories.length >= CATEGORY_FETCH_LIMIT);

  return { categories, hasNextPage };
}

/** Walks every page of the categories endpoint (max 100 per page). */
async function fetchCategoryList(url: string): Promise<Category[]> {
  const categories: Category[] = [];
  let page = 1;

  for (;;) {
    const separator = url.includes("?") ? "&" : "?";
    const result = await fetchCategoryPage(
      `${url}${separator}page=${page}&limit=${CATEGORY_FETCH_LIMIT}`
    );

    categories.push(...result.categories);

    if (!result.hasNextPage || result.categories.length === 0) break;

    page += 1;
  }

  return categories;
}

/**
 * Fetches the active categories from the Bechedaw API.
 * Intentionally uncached: the page streams fresh data on every request.
 */
export async function getCategories(): Promise<Category[]> {
  const categories = await fetchCategoryList(
    `${API_BASE_URL}/api/v1/categories`
  );

  return categories.filter((category) => category.isActive);
}

/**
 * Fetches every category, including inactive ones, for the admin dashboard.
 * Intentionally uncached: admins need the latest state after each change.
 */
export async function getAllCategories(): Promise<Category[]> {
  return fetchCategoryList(`${API_BASE_URL}/api/v1/categories`);
}

/** Fetches an active category by its slug, or null when it doesn't exist. */
export async function getCategoryBySlug(
  slug: string
): Promise<Category | null> {
  const categories = await getCategories();

  return categories.find((category) => category.slug === slug) ?? null;
}
