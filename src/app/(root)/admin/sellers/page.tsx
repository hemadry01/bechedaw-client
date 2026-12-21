import { AdminWorkspace } from "@/features/dashboard/admin/components/AdminWorkspace";
import { SellerApplicationsPanel } from "@/features/seller-application/components/SellerApplicationsPanel";

const AdminSellerApplicationsPage = () => {
  return (
    <AdminWorkspace>
      <SellerApplicationsPanel />
    </AdminWorkspace>
  );
};

export default AdminSellerApplicationsPage;
