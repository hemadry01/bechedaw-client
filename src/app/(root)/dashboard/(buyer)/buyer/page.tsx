import { Suspense } from "react";
import { headers } from "next/headers";

import { Spinner } from "@/components/ui/spinner";
import { BuyerDashboardHeader } from "@/features/dashboard/buyer/components/BuyerDashboardHeader";
import { BuyerStatsCards } from "@/features/dashboard/buyer/components/BuyerStatsCards";
import { QuickActions } from "@/features/dashboard/buyer/components/QuickActions";
import { RecentActivity } from "@/features/dashboard/buyer/components/RecentActivity";
import { SpendingOverview } from "@/features/dashboard/buyer/components/SpendingOverview";
import {
  emptyBuyerDashboardData,
  getBuyerDashboardData,
} from "@/features/dashboard/buyer/queries";
import { SellerApplicationNotice } from "@/features/seller-application/components/SellerApplicationNotice";
import { auth } from "@/lib/auth";

function BuyerDashboardFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center rounded-[18px] bg-white ring-1 ring-hairline">
      <Spinner className="size-6 text-teal" />
    </div>
  );
}

async function BuyerDashboardContent() {
  const session = await auth.api
    .getSession({ headers: await headers() })
    .catch(() => null);
  const dashboard = session
    ? await getBuyerDashboardData(session.user.id)
    : emptyBuyerDashboardData();

  return (
    <>
      <BuyerStatsCards stats={dashboard.stats} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_288px]">
        <SpendingOverview
          data={dashboard.spending}
          periods={dashboard.spendingPeriods}
        />
        <QuickActions />
      </div>
      <RecentActivity orders={dashboard.recentOrders} />
    </>
  );
}

const BuyerDashboardPage = () => {
  return (
    <div className="flex flex-col gap-6">
      <BuyerDashboardHeader />
      <SellerApplicationNotice />
      <Suspense fallback={<BuyerDashboardFallback />}>
        <BuyerDashboardContent />
      </Suspense>
    </div>
  );
};

export default BuyerDashboardPage;
