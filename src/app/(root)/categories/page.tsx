import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { CategoryCard } from "@/features/category/components/CategoryCard";
import type { Category } from "@/features/category/types";

export const metadata: Metadata = {
  title: "Categories | Bechedaw.com",
  description: "Browse popular categories on Bechedaw.com.",
};

// Static placeholder data. Replace with categories fetched from the backend.
const POPULAR_CATEGORIES: Category[] = [
  { id: "electronics", name: "Electronics", slug: "electronics", icon: "💻" },
  { id: "furniture", name: "Furniture", slug: "furniture", icon: "🛋️" },
  { id: "vehicles", name: "Vehicles", slug: "vehicles", icon: "🚗" },
  { id: "books", name: "Books", slug: "books", icon: "📖" },
  { id: "fashion", name: "Fashion", slug: "fashion", icon: "👕" },
  {
    id: "home-appliances",
    name: "Home Appliances",
    slug: "home-appliances",
    icon: "🏠",
  },
];

export default function CategoriesPage() {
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
            href="/listings"
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-lg text-sm font-semibold text-brand transition-colors outline-none hover:text-brand-dark focus-visible:ring-3 focus-visible:ring-brand/25"
          >
            View All Categories
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {POPULAR_CATEGORIES.map((category) => (
            <li key={category.id}>
              <CategoryCard category={category} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
