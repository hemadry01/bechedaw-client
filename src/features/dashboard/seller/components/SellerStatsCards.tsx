import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Listing } from "@/features/listing/types";
import type { Order } from "@/features/order/types";
import { cn } from "@/lib/utils";

const COMPACT_FORMAT = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const TONES = {
  teal: "bg-teal-soft text-teal",
  amber: "bg-amber-100 text-amber-700",
  slate: "bg-slate-100 text-slate-600",
} as const;

type SellerStatsCardsProps = {
  listings: Listing[];
  orders: Order[];
};

function SellerStatsCards({ listings, orders }: SellerStatsCardsProps) {
  const activeListings = listings.filter(
    (listing) => listing.status === "approved"
  ).length;
  const pendingListings = listings.filter(
    (listing) => listing.status === "pending"
  ).length;
  const pendingOrders = orders.filter(
    (order) => order.status === "pending"
  ).length;
  const revenue = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + order.totalPrice, 0);

  const stats = [
    {
      label: "Active listings",
      value: String(activeListings),
      hint: `${listings.length} total`,
      tone: "teal" as const,
    },
    {
      label: "Total revenue",
      value: `৳ ${COMPACT_FORMAT.format(revenue)}`,
      hint: "all time",
      tone: "slate" as const,
    },
    {
      label: "Pending orders",
      value: String(pendingOrders),
      hint: "awaiting action",
      tone: "amber" as const,
    },
    {
      label: "Under review",
      value: String(pendingListings),
      hint: "listings",
      tone: "amber" as const,
    },
  ];

  return (
    <section
      aria-label="Seller overview"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => (
        <Card key={stat.label} className="gap-0 rounded-2xl py-5 ring-hairline">
          <CardContent className="flex flex-col gap-5 px-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-subtle">
                {stat.label}
              </span>
              <Badge
                className={cn(
                  "h-7 rounded-full px-3 text-xs font-semibold",
                  TONES[stat.tone]
                )}
              >
                {stat.hint}
              </Badge>
            </div>
            <span className="text-[28px] leading-none font-extrabold tracking-[-0.02em] text-workspace">
              {stat.value}
            </span>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

export { SellerStatsCards };
