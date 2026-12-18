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

const MyListingsPage = () => {
  return (
    <DashboardShell
      title="My Listings"
      description="Manage the items you have listed for sale."
      icon={Store}
      requiredRole="SELL"
    >
      <Card className="rounded-2xl ring-slate-200/80">
        <CardHeader className="px-6 pt-2 sm:px-8">
          <CardTitle className="text-lg font-bold tracking-[-0.02em] text-ink">
            No listings yet
          </CardTitle>
          <CardDescription>
            You have not listed any items for sale. Create your first listing
            to get started.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-6 pb-8 sm:px-8">
          <Button
            render={<Link href="/sell" />}
            className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
          >
            Create a Listing
          </Button>
        </CardContent>
      </Card>
    </DashboardShell>
  );
};

export default MyListingsPage;
