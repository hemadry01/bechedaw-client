import Link from "next/link";

import { cn } from "@/lib/utils";
import type { Category } from "../types";

function CategoryCard({
  category,
  className,
}: {
  category: Category;
  className?: string;
}) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className={cn(
        "group flex h-full flex-col items-center justify-center gap-2.5 rounded-xl bg-[#f5f6f8] px-3 py-6 text-center transition-colors duration-200 outline-none hover:bg-brand-soft focus-visible:ring-3 focus-visible:ring-brand/25",
        className
      )}
    >
      <span className="text-4xl leading-none" aria-hidden="true">
        {category.icon}
      </span>
      <span className="text-sm font-semibold tracking-[-0.01em] text-ink">
        {category.name}
      </span>
    </Link>
  );
}

export { CategoryCard };
