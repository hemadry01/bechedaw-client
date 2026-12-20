import Link from "next/link";
import { Heart } from "lucide-react";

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

const WishlistPage = () => {
  return (
    <BuyerWorkspace>
      <div className="flex flex-col gap-6">
        <header>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            Wishlist
          </h1>
          <p className="mt-1.5 text-sm text-subtle">
            Everything you saved for later, in one place.
          </p>
        </header>

        <Card className="rounded-[18px] py-10 ring-hairline">
          <Empty>
            <EmptyHeader>
              <EmptyMedia
                variant="icon"
                className="size-12 rounded-full bg-teal-soft text-teal [&_svg:not([class*='size-'])]:size-5"
              >
                <Heart aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle className="text-base font-bold text-workspace">
                Your wishlist is empty
              </EmptyTitle>
              <EmptyDescription>
                Save the listings you love and they will show up here.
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
    </BuyerWorkspace>
  );
};

export default WishlistPage;
