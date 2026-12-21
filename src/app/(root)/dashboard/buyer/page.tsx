import { BuyerDashboardHeader } from "@/features/dashboard/buyer/components/BuyerDashboardHeader";
import { BuyerStatsCards } from "@/features/dashboard/buyer/components/BuyerStatsCards";
import { BuyerWorkspace } from "@/features/dashboard/buyer/components/BuyerWorkspace";
import { QuickActions } from "@/features/dashboard/buyer/components/QuickActions";
import { RecentActivity } from "@/features/dashboard/buyer/components/RecentActivity";
import { SpendingOverview } from "@/features/dashboard/buyer/components/SpendingOverview";
import { SellerApplicationNotice } from "@/features/seller-application/components/SellerApplicationNotice";

const BuyerDashboardPage = () => {
  return (
    <BuyerWorkspace>
      <div className="flex flex-col gap-6">
        <BuyerDashboardHeader />
        <SellerApplicationNotice />
        <BuyerStatsCards />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_288px]">
          <SpendingOverview />
          <QuickActions />
        </div>
        <RecentActivity />
      </div>
    </BuyerWorkspace>
  );
};

export default BuyerDashboardPage;
