import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { BuyerStat } from "@/features/dashboard/buyer/data";

function BuyerStatsCards({ stats }: { stats: BuyerStat[] }) {
  return (
    <section
      aria-label="Account overview"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => (
        <Card
          key={stat.label}
          className="gap-0 rounded-2xl py-5 ring-hairline"
        >
          <CardContent className="flex flex-col gap-5 px-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-subtle">
                {stat.label}
              </span>
              <Badge className="h-7 rounded-full bg-teal-soft px-3 text-xs font-semibold text-teal hover:bg-teal-soft">
                {stat.delta}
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

export { BuyerStatsCards };
