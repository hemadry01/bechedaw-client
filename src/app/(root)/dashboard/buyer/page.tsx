import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const BuyerDashboardPage = () => {
  return (
    <DashboardShell
      title="Buyer Dashboard"
      description="Track your orders and keep your account details up to date."
      icon={ShoppingBag}
      requiredRole="BUY"
    >
      <Card className="rounded-2xl ring-slate-200/80">
        <CardHeader className="px-6 pt-2 sm:px-8">
          <CardTitle className="text-lg font-bold tracking-[-0.02em] text-ink">
            Start shopping
          </CardTitle>
          <CardDescription>
            Browse listings from sellers in your community and place your first
            order.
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

export default BuyerDashboardPage;
