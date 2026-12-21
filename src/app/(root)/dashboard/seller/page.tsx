"use client";

import * as React from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { MonthlySales } from "@/features/dashboard/seller/components/MonthlySales";
import { QuickActions } from "@/features/dashboard/seller/components/QuickActions";
import { RecentActivity } from "@/features/dashboard/seller/components/RecentActivity";
import { SellerDashboardHeader } from "@/features/dashboard/seller/components/SellerDashboardHeader";
import { SellerStatsCards } from "@/features/dashboard/seller/components/SellerStatsCards";
import { fetchMyListings } from "@/features/listing/client";
import type { Listing } from "@/features/listing/types";
import { fetchSellerOrders } from "@/features/order/client";
import type { Order } from "@/features/order/types";

const SellerDashboardPage = () => {
  const [listings, setListings] = React.useState<Listing[]>([]);
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;

    Promise.all([fetchMyListings(), fetchSellerOrders()]).then(
      ([listingsResult, ordersResult]) => {
        if (!active) return;

        setListings(listingsResult.listings);
        setOrders(ordersResult.orders);
        setError(listingsResult.error ?? ordersResult.error ?? null);
        setIsLoading(false);
      }
    );

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <SellerDashboardHeader />

      {error && (
        <Alert className="border-slate-200 bg-slate-50 text-ink">
          <AlertTitle>Could not load your dashboard</AlertTitle>
          <AlertDescription className="text-ink/75">{error}</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <div className="flex min-h-40 items-center justify-center">
          <Spinner className="size-6 text-teal" />
        </div>
      ) : (
        <>
          <SellerStatsCards listings={listings} orders={orders} />
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_288px]">
            <MonthlySales orders={orders} />
            <QuickActions />
          </div>
          <RecentActivity orders={orders} />
        </>
      )}
    </div>
  );
};

export default SellerDashboardPage;
