import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";

import { getCategories } from "../api";
import { filterHomeCategories } from "../home";
import { CategoryCard } from "./CategoryCard";

/** Maximum categories shown on the home page. */
const HOME_CATEGORIES_LIMIT = 5;

function CategoryGridSkeleton() {
  return (
    <ul
      className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      aria-hidden="true"
    >
      {Array.from({ length: HOME_CATEGORIES_LIMIT }, (_, index) => (
        <li
          key={index}
          className="h-[108px] animate-pulse rounded-xl bg-[#f5f6f8]"
        />
      ))}
    </ul>
  );
}

function CategoriesUnavailable() {
  return (
    <p className="mt-5 rounded-xl bg-[#f5f6f8] px-4 py-6 text-sm text-muted-foreground">
      Categories are unavailable right now. Please try again later.
    </p>
  );
}

function CategoriesEmpty() {
  return (
    <p className="mt-5 rounded-xl bg-[#f5f6f8] px-4 py-6 text-sm text-muted-foreground">
      No categories available yet.
    </p>
  );
}

async function PopularCategories() {
  const allCategories = await getCategories().catch(() => null);

  if (!allCategories) return <CategoriesUnavailable />;

  const categories = filterHomeCategories(allCategories).slice(
    0,
    HOME_CATEGORIES_LIMIT
  );

  if (categories.length === 0) return <CategoriesEmpty />;

  return (
    <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {categories.map((category) => (
        <li key={category.id}>
          <CategoryCard category={category} />
        </li>
      ))}
    </ul>
  );
}

/** "Popular Categories" strip shown on the home page. */
function PopularCategoriesSection() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 md:py-10">
      <section aria-labelledby="popular-categories-heading">
        <div className="flex items-center justify-between gap-4">
          <h1
            id="popular-categories-heading"
            className="text-xl font-bold tracking-[-0.025em] text-ink sm:text-2xl"
          >
            Popular Categories
          </h1>

          <Link
            href="/categories"
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-lg text-sm font-semibold text-brand transition-colors outline-none hover:text-brand-dark focus-visible:ring-3 focus-visible:ring-brand/25"
          >
            View All Categories
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <Suspense fallback={<CategoryGridSkeleton />}>
          <PopularCategories />
        </Suspense>
      </section>
    </div>
  );
}

export { PopularCategoriesSection };
