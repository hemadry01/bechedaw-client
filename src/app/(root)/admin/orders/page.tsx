import type { Metadata } from "next";

import { AdminWorkspace } from "@/features/dashboard/admin/components/AdminWorkspace";
import { AdminOrdersPanel } from "@/features/order/components/AdminOrdersPanel";

export const metadata: Metadata = {
  title: "Orders | Admin | Bechedaw.com",
  description:
    "Track marketplace orders, update their status, cancel them or remove them from the Bechedaw admin dashboard.",
};

const AdminOrdersPage = () => {
  return (
    <AdminWorkspace>
      <AdminOrdersPanel />
    </AdminWorkspace>
  );
};

export default AdminOrdersPage;
