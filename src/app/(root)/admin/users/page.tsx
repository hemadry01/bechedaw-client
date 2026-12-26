import type { Metadata } from "next";

import { AdminWorkspace } from "@/features/dashboard/admin/components/AdminWorkspace";
import { AdminUsersPanel } from "@/features/user/components/AdminUsersPanel";

export const metadata: Metadata = {
  title: "Users | Admin | Bechedaw.com",
  description:
    "Browse registered Bechedaw accounts, filter by role and inspect user profile details.",
};

const AdminUsersPage = () => {
  return (
    <AdminWorkspace>
      <AdminUsersPanel />
    </AdminWorkspace>
  );
};

export default AdminUsersPage;
