import type { Metadata } from "next";

import { AdminWorkspace } from "@/features/dashboard/admin/components/AdminWorkspace";
import { AdminPaymentsPanel } from "@/features/payment/components/AdminPaymentsPanel";

export const metadata: Metadata = {
  title: "Payments | Admin | Bechedaw.com",
  description:
    "Monitor payment transactions, verification statuses and gateway details across the Bechedaw marketplace.",
};

const AdminPaymentsPage = () => {
  return (
    <AdminWorkspace>
      <AdminPaymentsPanel />
    </AdminWorkspace>
  );
};

export default AdminPaymentsPage;
