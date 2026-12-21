import type { ApiCategory, Category } from "./types";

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

/** Maps a backend category document to the shape used by the UI. */
export function toCategory({
  _id,
  name,
  description,
  image,
  isActive,
}: ApiCategory): Category {
  return {
    id: _id,
    name,
    slug: slugify(name),
    description,
    image: image || undefined,
    icon: getCategoryIcon(name),
    isActive: isActive !== false,
  };
}
