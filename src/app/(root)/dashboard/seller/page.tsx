import { QuickActions } from "@/features/dashboard/seller/components/QuickActions";
import { MonthlySales } from "@/features/dashboard/seller/components/MonthlySales";
import { RecentActivity } from "@/features/dashboard/seller/components/RecentActivity";
import { SellerDashboardHeader } from "@/features/dashboard/seller/components/SellerDashboardHeader";
import { SellerStatsCards } from "@/features/dashboard/seller/components/SellerStatsCards";
import { SellerWorkspace } from "@/features/dashboard/seller/components/SellerWorkspace";

const SellerDashboardPage = () => {
  return (
    <SellerWorkspace>
      <div className="flex flex-col gap-6">
        <SellerDashboardHeader />
        <SellerStatsCards />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_288px]">
          <MonthlySales />
          <QuickActions />
        </div>
        <RecentActivity />
      </div>
    </SellerWorkspace>
  );
};

export default SellerDashboardPage;
