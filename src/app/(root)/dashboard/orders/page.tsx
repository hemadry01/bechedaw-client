import Link from "next/link";
import { Package } from "lucide-react";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const MyOrdersPage = () => {
  return (
    <DashboardShell
      title="My Orders"
      description="Review the orders you have placed and their status."
      icon={Package}
    >
      <Card className="rounded-2xl ring-slate-200/80">
        <CardHeader className="px-6 pt-2 sm:px-8">
          <CardTitle className="text-lg font-bold tracking-[-0.02em] text-ink">
            No orders yet
          </CardTitle>
          <CardDescription>
            When you place an order, it will appear here so you can follow its
            progress.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-6 pb-8 sm:px-8">
          <Button
            render={<Link href="/listings" />}
            className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
          >
            Browse Listings
          </Button>
        </CardContent>
      </Card>
    </DashboardShell>
  );
};

export default MyOrdersPage;
