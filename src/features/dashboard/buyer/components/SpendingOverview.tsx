"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type {
  SpendingPeriod,
  SpendingPoint,
} from "@/features/dashboard/buyer/data";

const chartConfig = {
  spent: {
    label: "Spent",
    color: "var(--teal)",
  },
} satisfies ChartConfig;

function SpendingOverview({
  data,
  periods,
}: {
  data: SpendingPoint[];
  periods: SpendingPeriod[];
}) {
  const [periodLabel, setPeriodLabel] = React.useState(
    periods[0]?.label ?? ""
  );
  const period =
    periods.find((item) => item.label === periodLabel) ??
    periods[0] ?? { label: "Last 6 months", months: [] };

  const visibleData = React.useMemo(
    () => data.filter((point) => period.months.includes(point.month)),
    [data, period.months]
  );

  return (
    <Card className="gap-4 rounded-[18px] py-5 ring-hairline">
      <CardHeader className="flex flex-row items-center justify-between gap-3 px-7">
        <CardTitle className="text-lg font-bold text-workspace">
          Your spending overview
        </CardTitle>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className="group inline-flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1 text-xs font-medium text-subtle transition-colors outline-none hover:text-workspace focus-visible:ring-3 focus-visible:ring-teal/25 data-[popup-open]:text-workspace"
              />
            }
          >
            {period.label}
            <ChevronDown
              className="size-3.5 transition-transform group-data-[popup-open]:rotate-180"
              aria-hidden="true"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="min-w-40 rounded-xl border border-hairline bg-white p-1.5 text-workspace shadow-[0_18px_50px_-20px_rgba(15,28,45,0.35)] ring-0"
          >
            <DropdownMenuRadioGroup
              value={period.label}
              onValueChange={(value) => {
                if (periods.some((item) => item.label === value)) {
                  setPeriodLabel(value);
                }
              }}
            >
              {periods.map((item) => (
                <DropdownMenuRadioItem
                  key={item.label}
                  value={item.label}
                  className="cursor-pointer rounded-lg px-2.5 py-2 text-sm font-medium focus:bg-teal-soft focus:text-teal"
                >
                  {item.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className="px-4">
        <ChartContainer config={chartConfig} className="h-[250px] w-full">
          <BarChart
            data={visibleData}
            margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
          >
            <CartesianGrid
              vertical={false}
              stroke="var(--hairline)"
              strokeDasharray="0"
            />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={12}
              tick={{ fontSize: 11, fill: "var(--subtle)" }}
            />
            <YAxis hide />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  formatter={(value) => `৳${Number(value).toLocaleString()}`}
                />
              }
            />
            <Bar dataKey="spent" radius={8} maxBarSize={52}>
              {visibleData.map((point, index) => (
                <Cell
                  key={point.month}
                  fill={
                    index === visibleData.length - 1
                      ? "var(--teal)"
                      : "var(--teal-faint)"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export { SpendingOverview };
