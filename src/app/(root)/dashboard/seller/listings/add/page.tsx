import { Suspense } from "react";

import { getCategories } from "@/features/category/api";
import { ListingCreateForm } from "@/features/listing-create/components/ListingCreateForm";
import { toListingCategoryOptions } from "@/features/listing-create/data";

async function SellerListingForm() {
  const categories = await getCategories().catch(() => []);

  return (
    <ListingCreateForm
      role="SELL"
      categories={toListingCategoryOptions(categories)}
      className="mt-0"
    />
  );
}

const SellerAddListingPage = () => {
  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
          Add listing
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-subtle">
          Add photos, pricing and details so buyers can find your item. New
          listings are reviewed before they go live.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="h-[520px] animate-pulse rounded-2xl bg-[#f5f6f8]" />
        }
      >
        <SellerListingForm />
      </Suspense>
    </div>
  );
};

export default SellerAddListingPage;
