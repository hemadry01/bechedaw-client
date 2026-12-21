import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminWorkspace } from "@/features/dashboard/admin/components/AdminWorkspace";
import { AdminListingsPanel } from "@/features/listing/components/AdminListingsPanel";

export const metadata: Metadata = {
  title: "Listings | Admin | Bechedaw.com",
  description:
    "Browse and manage every marketplace listing from the Bechedaw admin dashboard.",
};

const AdminListingsPage = () => {
  return (
    <AdminWorkspace>
      <Suspense
        fallback={
          <div className="h-[520px] animate-pulse rounded-2xl bg-[#f5f6f8]" />
        }
      >
        <AdminListingsPanel />
      </Suspense>
    </AdminWorkspace>
  );
};

export default AdminListingsPage;
