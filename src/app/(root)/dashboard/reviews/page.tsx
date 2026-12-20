import Link from "next/link";
import { Star } from "lucide-react";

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
import { BuyerWorkspace } from "@/features/dashboard/buyer/components/BuyerWorkspace";

const BuyerReviewsPage = () => {
  return (
    <BuyerWorkspace>
      <div className="flex flex-col gap-6">
        <header>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            My reviews
          </h1>
          <p className="mt-1.5 text-sm text-subtle">
            Ratings and feedback you shared on past orders.
          </p>
        </header>

        <Card className="rounded-[18px] py-10 ring-hairline">
          <Empty>
            <EmptyHeader>
              <EmptyMedia
                variant="icon"
                className="size-12 rounded-full bg-teal-soft text-teal [&_svg:not([class*='size-'])]:size-5"
              >
                <Star aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle className="text-base font-bold text-workspace">
                No reviews yet
              </EmptyTitle>
              <EmptyDescription>
                Once you review a product from a completed order, it will
                appear here.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                render={<Link href="/dashboard/orders" />}
                className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
              >
                View my orders
              </Button>
            </EmptyContent>
          </Empty>
        </Card>
      </div>
    </BuyerWorkspace>
  );
};

export default BuyerReviewsPage;
