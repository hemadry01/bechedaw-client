"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  SORT_OPTIONS,
  toListingQueryString,
  type ListingFilters,
} from "../filters";

/** Sort control shown above the Browse Listings grid. */
function ListingsSort({ initial }: { initial: ListingFilters }) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  function changeSort(sort: string) {
    const query = toListingQueryString({ ...initial, sort });

    startTransition(() => {
      router.push(query ? `/listings?${query}` : "/listings");
    });
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="listing-sort" className="text-sm font-medium text-ink">
        Sort by:
      </label>
      <NativeSelect
        id="listing-sort"
        name="sort"
        value={initial.sort ?? "newest"}
        disabled={isPending}
        onChange={(event) => changeSort(event.target.value)}
        className="w-[170px] [&>select]:h-10 [&>select]:rounded-xl [&>select]:border-slate-200 [&>select]:bg-white [&>select]:pr-9 [&>select]:pl-3.5 [&>select]:text-sm [&>select]:font-medium [&>select]:text-ink [&>select]:shadow-[0_1px_2px_rgba(15,28,45,0.04)] [&>svg]:right-3 [&>svg]:text-ink"
      >
        {SORT_OPTIONS.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}

export { ListingsSort };
