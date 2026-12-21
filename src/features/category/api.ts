import { toCategory } from "./mappers";
import type { ApiCategory, Category } from "./types";

const API_BASE_URL = process.env.BASE_URL;

type CategoriesResponse = {
  data?: ApiCategory[];
};

async function fetchCategoryList(url: string): Promise<Category[]> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch categories: ${response.status} ${response.statusText}`
    );
  }

  const payload: ApiCategory[] | CategoriesResponse = await response.json();
  const categories = Array.isArray(payload) ? payload : (payload.data ?? []);

  return categories
    .filter((category) => category?._id && category?.name)
    .map(toCategory);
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
