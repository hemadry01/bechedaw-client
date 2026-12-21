import type { Metadata } from "next";

import { AdminCategoriesPanel } from "@/features/category/components/AdminCategoriesPanel";
import { AdminWorkspace } from "@/features/dashboard/admin/components/AdminWorkspace";

export const metadata: Metadata = {
  title: "Categories | Admin | Bechedaw.com",
  description:
    "Create, rename, deactivate or delete marketplace categories from the Bechedaw admin dashboard.",
};

const AdminCategoriesPage = () => {
  return (
    <AdminWorkspace>
      <AdminCategoriesPanel />
    </AdminWorkspace>
  );
};

export default AdminCategoriesPage;
