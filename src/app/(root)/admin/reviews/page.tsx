import type { Metadata } from "next";

import { AdminWorkspace } from "@/features/dashboard/admin/components/AdminWorkspace";
import { AdminReviewsPanel } from "@/features/review/components/AdminReviewsPanel";

export const metadata: Metadata = {
  title: "Reviews | Admin | Bechedaw.com",
  description:
    "Moderate marketplace reviews, fix ratings and remove rule-breaking comments from the Bechedaw admin dashboard.",
};

const AdminReviewsPage = () => {
  return (
    <AdminWorkspace>
      <AdminReviewsPanel />
    </AdminWorkspace>
  );
};

export default AdminReviewsPage;
