import type { ApiCategory, Category } from "./types";

const API_BASE_URL = process.env.BASE_URL;

const CATEGORY_ICONS: Array<{ match: RegExp; icon: string }> = [
  { match: /electronic/i, icon: "💻" },
  { match: /furniture|home/i, icon: "🛋️" },
  { match: /vehicle|car/i, icon: "🚗" },
  { match: /book/i, icon: "📖" },
  { match: /fashion|cloth/i, icon: "👕" },
  { match: /appliance/i, icon: "🏠" },
];

function getCategoryIcon(name: string): string {
  return CATEGORY_ICONS.find(({ match }) => match.test(name))?.icon ?? "🏷️";
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toCategory({
  _id,
  name,
  description,
  image,
}: ApiCategory): Category {
  return {
    id: _id,
    name,
    slug: slugify(name),
    description,
    image: image || undefined,
    icon: getCategoryIcon(name),
  };
}

type CategoriesResponse = {
  data?: ApiCategory[];
};

/**
 * Fetches the active categories from the Bechedaw API.
 * Intentionally uncached: the page streams fresh data on every request.
 */
export async function getCategories(): Promise<Category[]> {
  const response = await fetch(`${API_BASE_URL}/api/v1/categories`, {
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
    .filter((category) => category.isActive !== false)
    .map(toCategory);
}

/** Fetches an active category by its slug, or null when it doesn't exist. */
export async function getCategoryBySlug(
  slug: string
): Promise<Category | null> {
  const categories = await getCategories();

  return categories.find((category) => category.slug === slug) ?? null;
}
