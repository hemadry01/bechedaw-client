import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";

import { getCategories } from "@/features/category/api";
import { AdminWorkspace } from "@/features/dashboard/admin/components/AdminWorkspace";
import { ListingCreateForm } from "@/features/listing-create/components/ListingCreateForm";
import { toListingCategoryOptions } from "@/features/listing-create/data";

export const metadata: Metadata = {
  title: "Add Listing | Admin | Bechedaw.com",
  description:
    "Create a marketplace listing from the Bechedaw admin dashboard.",
};

async function AdminListingCreateForm() {
  const categories = await getCategories().catch(() => []);

  return (
    <ListingCreateForm
      role="ADMIN"
      categories={toListingCategoryOptions(categories)}
      className="mt-0"
    />
  );
}

const AdminAddListingPage = () => {
  return (
    <AdminWorkspace>
      <div className="flex flex-col gap-6">
        <div>
          <Link
            href="/admin/listings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-subtle transition-colors hover:text-workspace"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to listings
          </Link>
          <h1 className="mt-3 text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            Add Listing
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-subtle">
            Create a listing on behalf of a seller. Choose the seller account
            in the form below - the rest works exactly like the seller-facing
            page.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-[520px] animate-pulse rounded-2xl bg-[#f5f6f8]" />
          }
        >
          <AdminListingCreateForm />
        </Suspense>
      </div>
    </AdminWorkspace>
  );
};

export default AdminAddListingPage;
