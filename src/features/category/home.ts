import type { Category } from "./types";

/** Category names hidden from the home page only. */
const HIDDEN_HOME_CATEGORY_NAMES = new Set([
  "fashion",
  "mobile",
  "groceries & pet supplies",
]);

function normalizeCategoryName(name: string): string {
  return name.replace(/\s+/g, " ").trim().toLowerCase();
}

export function isHomeCategoryHidden(
  category: Pick<Category, "name">
): boolean {
  return HIDDEN_HOME_CATEGORY_NAMES.has(normalizeCategoryName(category.name));
}

export function filterHomeCategories(categories: Category[]): Category[] {
  return categories.filter((category) => !isHomeCategoryHidden(category));
}
