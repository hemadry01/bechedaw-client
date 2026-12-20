import type { Metadata } from "next";
import { Suspense } from "react";

import { getCategories } from "@/features/category/api";
import { CategoryCard } from "@/features/category/components/CategoryCard";
import { CategorySidebar } from "@/features/category/components/CategorySidebar";

export const metadata: Metadata = {
  title: "Categories | Bechedaw.com",
  description: "Browse popular categories on Bechedaw.com.",
};

function CategoriesPageSkeleton() {
  return (
    <div
      className="grid gap-8 lg:grid-cols-[232px_minmax(0,1fr)] lg:items-start"
      aria-hidden="true"
    >
      <div className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-4">
        <div className="h-3 w-24 rounded bg-slate-100" />
        <div className="mt-3 space-y-2">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-9 rounded-lg bg-[#f5f6f8]" />
          ))}
        </div>
      </div>

      <div className="animate-pulse">
        <div className="h-7 w-48 rounded bg-slate-100" />
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <li key={index} className="h-[108px] rounded-xl bg-[#f5f6f8]" />
          ))}
        </ul>
      </div>
    </div>
  );
}

async function CategoriesBrowser() {
  const categories = await getCategories().catch(() => null);

  if (!categories) {
    return (
      <p className="rounded-xl bg-[#f5f6f8] px-4 py-6 text-sm text-muted-foreground">
        Categories are unavailable right now. Please try again later.
      </p>
    );
  }

  if (categories.length === 0) {
    return (
      <p className="rounded-xl bg-[#f5f6f8] px-4 py-6 text-sm text-muted-foreground">
        No categories available yet.
      </p>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[232px_minmax(0,1fr)] lg:items-start">
      <CategorySidebar categories={categories} />

      <section aria-labelledby="all-categories-heading" className="min-w-0">
        <div className="flex items-center justify-between gap-4">
          <h1
            id="all-categories-heading"
            className="text-xl font-bold tracking-[-0.025em] text-ink sm:text-2xl"
          >
            All Categories
          </h1>
          <span className="shrink-0 rounded-full bg-[#f5f6f8] px-3 py-1 text-xs font-semibold text-muted-foreground">
            {categories.length}{" "}
            {categories.length === 1 ? "category" : "categories"}
          </span>
        </div>

        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {categories.map((category) => (
            <li key={category.id}>
              <CategoryCard category={category} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 md:py-10">
      <Suspense fallback={<CategoriesPageSkeleton />}>
        <CategoriesBrowser />
      </Suspense>
    </div>
  );
}
