import Link from "next/link";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const MyPurchasesPage = () => {
  return (
    <DashboardShell
      title="My Purchases"
      description="Items you bought from other sellers on Bechedaw.com."
      icon="orders"
    >
      <Card className="rounded-2xl ring-slate-200/80">
        <CardHeader className="px-6 pt-2 sm:px-8">
          <CardTitle className="text-lg font-bold tracking-[-0.02em] text-ink">
            No purchases yet
          </CardTitle>
          <CardDescription>
            When you buy an item, it will appear here so you can track the
            purchase.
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

export default MyPurchasesPage;
