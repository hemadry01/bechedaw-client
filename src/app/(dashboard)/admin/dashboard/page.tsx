import { AdminDashboardHeader } from "@/features/dashboard/admin/components/AdminDashboardHeader";
import { AdminStatsCards } from "@/features/dashboard/admin/components/AdminStatsCards";
import { AdminWorkspace } from "@/features/dashboard/admin/components/AdminWorkspace";
import { PlatformRevenueTrend } from "@/features/dashboard/admin/components/PlatformRevenueTrend";
import { QuickActions } from "@/features/dashboard/admin/components/QuickActions";
import { RecentActivity } from "@/features/dashboard/admin/components/RecentActivity";

const AdminDashboardPage = () => {
  return (
    <AdminWorkspace>
      <div className="flex flex-col gap-6">
        <AdminDashboardHeader />
        <AdminStatsCards />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_288px]">
          <PlatformRevenueTrend />
          <QuickActions />
        </div>
        <RecentActivity />
      </div>
    </AdminWorkspace>
  );
};

export default AdminDashboardPage;
