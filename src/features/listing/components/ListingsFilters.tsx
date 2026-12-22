"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Filter, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Slider } from "@/components/ui/slider";
import type { Category } from "@/features/category/types";
import {
  CONDITION_OPTIONS,
  PRICE_MAX,
  PRICE_MIN,
  PRICE_STEP,
  toListingQueryString,
  type ListingFilters as ListingFiltersState,
} from "../filters";

const SELECT_CLASS =
  "w-full [&>select]:h-10 [&>select]:rounded-lg [&>select]:border-slate-200 [&>select]:bg-white [&>select]:pr-9 [&>select]:pl-3 [&>select]:text-sm [&>select]:font-medium [&>select]:text-ink [&>select]:shadow-[0_1px_2px_rgba(15,28,45,0.04)] [&>svg]:right-3 [&>svg]:text-ink";

function formatPrice(price: number): string {
  return `৳ ${new Intl.NumberFormat("en-US").format(price)}`;
}

/**
 * Advanced filter panel shown on the right side of the Browse Listings page.
 * Applies the selected filters by navigating to the matching URL.
 */
function ListingsFilters({
  categories,
  locations,
  initial,
}: {
  categories: Category[];
  /** Locations collected from the current listings. */
  locations: string[];
  /** Filters currently applied through the URL. */
  initial: ListingFiltersState;
}) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const [category, setCategory] = React.useState(initial.category ?? "");
  const [price, setPrice] = React.useState<[number, number]>([
    initial.minPrice ?? PRICE_MIN,
    initial.maxPrice ?? PRICE_MAX,
  ]);
  const [conditions, setConditions] = React.useState<string[]>(
    initial.condition ?? []
  );
  const [location, setLocation] = React.useState(initial.location ?? "");

  function toggleCondition(value: string, checked: boolean) {
    setConditions((current) =>
      checked
        ? [...new Set([...current, value])]
        : current.filter((item) => item !== value)
    );
  }

  function navigate(filters: ListingFiltersState) {
    const query = toListingQueryString(filters);
    startTransition(() => {
      router.push(query ? `/listings?${query}` : "/listings");
    });
  }

  function applyFilters() {
    navigate({
      q: initial.q,
      sort: initial.sort,
      category: category || undefined,
      minPrice: price[0] > PRICE_MIN ? price[0] : undefined,
      maxPrice: price[1] < PRICE_MAX ? price[1] : undefined,
      condition: conditions.length ? conditions : undefined,
      location: location || undefined,
    });
  }

  function resetFilters() {
    setCategory("");
    setPrice([PRICE_MIN, PRICE_MAX]);
    setConditions([]);
    setLocation("");
    navigate({ q: initial.q });
  }

  return (
    <form
      aria-labelledby="listing-filters-heading"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,28,45,0.04)]"
      onSubmit={(event) => {
        event.preventDefault();
        applyFilters();
      }}
    >
      <h2
        id="listing-filters-heading"
        className="flex items-center gap-2 text-base font-bold tracking-[-0.01em] text-ink"
      >
        <Filter className="size-4 fill-ink text-ink" aria-hidden="true" />
        Filter Results
      </h2>

      <div className="mt-5 space-y-5">
        <div className="space-y-2">
          <label
            htmlFor="filter-category"
            className="block text-sm font-semibold text-ink"
          >
            Category
          </label>
          <NativeSelect
            id="filter-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className={SELECT_CLASS}
          >
            <NativeSelectOption value="">All Categories</NativeSelectOption>
            {categories.map((item) => (
              <NativeSelectOption key={item.id} value={item.id}>
                {item.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>

        <div className="space-y-3">
          <span
            id="filter-price-label"
            className="block text-sm font-semibold text-ink"
          >
            Price Range
          </span>
          <Slider
            aria-labelledby="filter-price-label"
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={PRICE_STEP}
            value={price}
            onValueChange={(value) =>
              setPrice(value as unknown as [number, number])
            }
            className="[&_[data-slot=slider-range]]:bg-brand [&_[data-slot=slider-thumb]]:size-4 [&_[data-slot=slider-thumb]]:border-brand [&_[data-slot=slider-thumb]]:bg-brand"
          />
          <div className="flex items-center justify-between text-sm font-medium text-ink">
            <span>{formatPrice(price[0])}</span>
            <span>
              {price[1] >= PRICE_MAX
                ? `${formatPrice(PRICE_MAX)}+`
                : formatPrice(price[1])}
            </span>
          </div>
        </div>

        <fieldset className="space-y-2.5">
          <legend className="text-sm font-semibold text-ink">Condition</legend>
          {CONDITION_OPTIONS.map((option) => {
            const id = `filter-condition-${option.value}`;

            return (
              <div key={option.value} className="flex items-center gap-2.5">
                <Checkbox
                  id={id}
                  checked={conditions.includes(option.value)}
                  onCheckedChange={(checked) =>
                    toggleCondition(option.value, checked === true)
                  }
                  className="rounded-[5px] data-checked:border-brand data-checked:bg-brand"
                />
                <label htmlFor={id} className="text-sm text-slate-600">
                  {option.label}
                </label>
              </div>
            );
          })}
        </fieldset>

        <div className="space-y-2">
          <label
            htmlFor="filter-location"
            className="block text-sm font-semibold text-ink"
          >
            Location
          </label>
          <NativeSelect
            id="filter-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            className={SELECT_CLASS}
          >
            <NativeSelectOption value="">All Locations</NativeSelectOption>
            {locations.map((item) => (
              <NativeSelectOption key={item} value={item}>
                {item}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>

      <div className="mt-6 space-y-2.5">
        <Button
          type="submit"
          disabled={isPending}
          className="h-10 w-full rounded-lg bg-brand text-sm font-semibold text-white hover:bg-brand-dark"
        >
          <Filter className="size-4" aria-hidden="true" />
          Apply Filter
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={resetFilters}
          className="h-10 w-full rounded-lg border-brand/50 text-sm font-semibold text-brand hover:bg-brand-soft hover:text-brand-dark"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Reset
        </Button>
      </div>
    </form>
  );
}

export { ListingsFilters };
