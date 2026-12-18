import Link from "next/link";
import { Store } from "lucide-react";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const SellerDashboardPage = () => {
  return (
    <DashboardShell
      title="Seller Dashboard"
      description="Manage your listings and keep track of the orders you receive."
      icon={Store}
      requiredRole="SELL"
    >
      <Card className="rounded-2xl ring-slate-200/80">
        <CardHeader className="px-6 pt-2 sm:px-8">
          <CardTitle className="text-lg font-bold tracking-[-0.02em] text-ink">
            Grow your store
          </CardTitle>
          <CardDescription>
            Create a listing to reach buyers, or review the items you already
            have for sale.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3 px-6 pb-8 sm:px-8">
          <Button
            render={<Link href="/sell" />}
            className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
          >
            Create a Listing
          </Button>
          <Button
            variant="outline"
            render={<Link href="/dashboard/listings" />}
            className="h-10 rounded-lg border-brand/40 bg-white px-4 text-sm font-semibold text-brand shadow-none hover:border-brand hover:bg-brand-soft hover:text-brand"
          >
            View My Listings
          </Button>
        </CardContent>
      </Card>
    </DashboardShell>
  );
};

export default SellerDashboardPage;
