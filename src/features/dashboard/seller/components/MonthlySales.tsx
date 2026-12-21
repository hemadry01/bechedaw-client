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
import type { Order } from "@/features/order/types";
import { salesPeriods, type SalesPeriod } from "@/features/dashboard/seller/data";

const chartConfig = {
  sales: {
    label: "Sales",
    color: "var(--teal)",
  },
} satisfies ChartConfig;

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}`;
}

function monthLabel(date: Date, months: number): string {
  return months > 6
    ? date.toLocaleString("en", { month: "short", year: "2-digit" })
    : date.toLocaleString("en", { month: "short" });
}

type MonthlySalesProps = {
  orders: Order[];
};

function MonthlySales({ orders }: MonthlySalesProps) {
  const [period, setPeriod] = React.useState<SalesPeriod>(salesPeriods[1]);

  const points = React.useMemo(() => {
    const now = new Date();
    const months = Array.from({ length: period.months }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (period.months - 1 - index),
        1
      );

      return {
        key: monthKey(date),
        month: monthLabel(date, period.months),
        sales: 0,
      };
    });
    const byKey = new Map(months.map((point) => [point.key, point]));

    for (const order of orders) {
      if (order.status === "cancelled") continue;

      const date = new Date(order.createdAt);

      if (Number.isNaN(date.getTime())) continue;

      const point = byKey.get(monthKey(date));

      if (point) point.sales += order.totalPrice;
    }

    return months;
  }, [orders, period]);

  const hasSales = points.some((point) => point.sales > 0);

  return (
    <Card className="gap-4 rounded-[18px] py-5 ring-hairline">
      <CardHeader className="flex flex-row items-center justify-between gap-3 px-7">
        <CardTitle className="text-lg font-bold text-workspace">
          Monthly sales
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
                const next = salesPeriods.find((item) => item.label === value);
                if (next) setPeriod(next);
              }}
            >
              {salesPeriods.map((item) => (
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
        {hasSales ? (
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <BarChart
              data={points}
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
              <Bar dataKey="sales" radius={8} maxBarSize={52}>
                {points.map((point, index) => (
                  <Cell
                    key={point.key}
                    fill={
                      index === points.length - 1
                        ? "var(--teal)"
                        : "var(--teal-faint)"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        ) : (
          <div className="flex h-[250px] items-center justify-center rounded-xl border border-dashed border-hairline text-sm text-subtle">
            Sales will appear here once buyers order your listings.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export { MonthlySales };
