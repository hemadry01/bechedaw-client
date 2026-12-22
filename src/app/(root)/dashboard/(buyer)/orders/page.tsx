import Link from "next/link";
import { Package } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

const MyOrdersPage = () => {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
          My orders
        </h1>
        <p className="mt-1.5 text-sm text-subtle">
          Review the orders you have placed and their status.
        </p>
      </header>

      <Card className="rounded-[18px] py-10 ring-hairline">
        <Empty>
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="size-12 rounded-full bg-teal-soft text-teal [&_svg:not([class*='size-'])]:size-5"
            >
              <Package aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle className="text-base font-bold text-workspace">
              No orders yet
            </EmptyTitle>
            <EmptyDescription>
              When you place an order, it will appear here so you can follow its
              progress.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              render={<Link href="/listings" />}
              className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
            >
              Browse listings
            </Button>
          </EmptyContent>
        </Empty>
      </Card>
    </div>
  );
};

export default MyOrdersPage;
