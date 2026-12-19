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
    <div
      className={cn(
        "group flex h-full flex-col items-center justify-center gap-2.5 rounded-xl bg-[#f5f6f8] px-3 py-6 text-center transition-colors duration-200 hover:bg-brand-soft",
        className
      )}
    >
      <span className="text-4xl leading-none" aria-hidden="true">
        {category.icon}
      </span>
      <span className="text-sm font-semibold tracking-[-0.01em] text-ink">
        {category.name}
      </span>
    </div>
  );
}

export { CategoryCard };
