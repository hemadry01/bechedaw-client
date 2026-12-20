import Link from "next/link";

import { cn } from "@/lib/utils";
import type { Category } from "../types";

function CategorySidebar({
  categories,
  activeSlug,
}: {
  categories: Category[];
  activeSlug?: string;
}) {
  return (
    <aside
      aria-labelledby="category-sidebar-heading"
      className="rounded-2xl border border-slate-200/80 bg-white p-4 lg:sticky lg:top-24"
    >
      <h2
        id="category-sidebar-heading"
        className="px-2 text-xs font-bold tracking-[0.08em] text-muted-foreground uppercase"
      >
        Categories
      </h2>

      <ul className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {categories.map((category) => {
          const isActive = category.slug === activeSlug;

          return (
            <li key={category.id} className="shrink-0 lg:shrink">
              <Link
                href={`/categories/${category.slug}`}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-w-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand/25 lg:w-full",
                  isActive
                    ? "bg-brand text-brand-foreground shadow-sm shadow-brand/20"
                    : "text-ink hover:bg-brand-soft hover:text-brand"
                )}
              >
                <span className="text-base leading-none" aria-hidden="true">
                  {category.icon}
                </span>
                <span className="truncate">{category.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

export { CategorySidebar };
