import type { Metadata } from "next";
import { Suspense } from "react";

import { getCategories } from "@/features/category/api";
import { ListingCreateScreen } from "@/features/listing-create/components/ListingCreateScreen";
import { toListingCategoryOptions } from "@/features/listing-create/data";

export const metadata: Metadata = {
  title: "Sell an Item | Bechedaw.com",
  description:
    "Create a listing and reach buyers across Bangladesh on Bechedaw.com.",
};

async function ListingCreateContent() {
  const categories = await getCategories().catch(() => []);

  return (
    <ListingCreateScreen
      initialRole="SELL"
      categories={toListingCategoryOptions(categories)}
    />
  );
}

function ListingCreateFallback() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 md:py-10">
      <div className="h-5 w-64 animate-pulse rounded-md bg-[#f5f6f8]" />
      <div className="mt-6 h-[184px] animate-pulse rounded-2xl bg-[#f5f6f8]" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-5">
          <div className="h-[420px] animate-pulse rounded-2xl bg-[#f5f6f8]" />
          <div className="h-[380px] animate-pulse rounded-2xl bg-[#f5f6f8]" />
        </div>
        <div className="h-[360px] animate-pulse rounded-2xl bg-[#f5f6f8]" />
      </div>
    </div>
  );
}

export default function SellPage() {
  return (
    <Suspense fallback={<ListingCreateFallback />}>
      <ListingCreateContent />
    </Suspense>
  );
}
