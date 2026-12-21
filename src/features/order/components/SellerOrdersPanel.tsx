"use client";

import * as React from "react";
import { Package, RefreshCw } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { fetchSellerOrders, updateOrderStatus } from "../client";
import { summarizeOrders } from "../mappers";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUSES,
  type Order,
  type OrderStatus,
} from "../types";

const HEAD_CLASS =
  "text-[11px] font-bold tracking-[0.08em] text-subtle uppercase";

const PRICE_FORMAT = new Intl.NumberFormat("en-US");
const DATE_FORMAT = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-sky-100 text-sky-700",
  shipped: "bg-indigo-100 text-indigo-700",
  delivered: "bg-teal-soft text-teal",
  cancelled: "bg-destructive/10 text-destructive",
};

function formatPrice(value: number): string {
  return `৳ ${PRICE_FORMAT.format(value)}`;
}

function formatDate(value?: string): string {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "—" : DATE_FORMAT.format(date);
}

function orderNumber(id: string): string {
  return `#${id.slice(-8).toUpperCase()}`;
}

function SellerOrdersPanel() {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    const result = await fetchSellerOrders();
    setOrders(result.orders);
    setLoadError(result.error ?? null);
  }, []);

  React.useEffect(() => {
    let active = true;

    fetchSellerOrders().then((result) => {
      if (!active) return;
      setOrders(result.orders);
      setLoadError(result.error ?? null);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  async function handleRefresh() {
    setIsLoading(true);
    await load();
    setIsLoading(false);
  }

  async function handleStatusChange(order: Order, status: OrderStatus) {
    if (order.status === status || busyId) return;

    setBusyId(order.id);
    setActionError(null);

    const result = await updateOrderStatus(order.id, status);

    setBusyId(null);

    if (result.error) {
      setActionError(result.error);
      return;
    }

    setOrders((current) =>
      current.map((item) =>
        item.id === order.id
          ? { ...item, status, updatedAt: new Date().toISOString() }
          : item
      )
    );
  }

  const summary = React.useMemo(() => summarizeOrders(orders), [orders]);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            Sales &amp; orders
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-subtle">
            Orders buyers place on your listings. Keep their delivery status up
            to date.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => void handleRefresh()}
          disabled={isLoading}
          className="h-[42px] gap-2 rounded-[10px] border-hairline bg-white px-4 text-[13px] font-semibold text-workspace hover:bg-teal-soft"
        >
          <RefreshCw
            className={`size-4 ${isLoading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          Refresh
        </Button>
      </header>

      <div className="flex flex-wrap gap-2.5">
        <Badge className="h-7 rounded-full bg-teal-soft px-3 text-xs font-semibold text-teal">
          {summary.total} total
        </Badge>
        <Badge className="h-7 rounded-full bg-slate-100 px-3 text-xs font-semibold text-slate-600">
          {formatPrice(summary.revenue)} revenue
        </Badge>
        <Badge className="h-7 rounded-full bg-amber-100 px-3 text-xs font-semibold text-amber-700">
          {summary.pending} pending
        </Badge>
        <Badge className="h-7 rounded-full bg-teal-soft px-3 text-xs font-semibold text-teal">
          {summary.delivered} delivered
        </Badge>
        <Badge className="h-7 rounded-full bg-destructive/10 px-3 text-xs font-semibold text-destructive">
          {summary.cancelled} cancelled
        </Badge>
      </div>

      {actionError && (
        <Alert
          variant="destructive"
          className="border-destructive/30 bg-destructive/5"
        >
          <AlertTitle>Could not update the order</AlertTitle>
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      )}

      {loadError && (
        <Alert className="border-slate-200 bg-slate-50 text-ink">
          <AlertTitle>Could not load your orders</AlertTitle>
          <AlertDescription className="text-ink/75">{loadError}</AlertDescription>
        </Alert>
      )}

      <Card className="rounded-[18px] py-5 ring-hairline">
        <CardHeader className="px-7 pb-3">
          <h2 className="text-lg font-bold text-workspace">Orders on my listings</h2>
        </CardHeader>
        <CardContent className="px-7">
          {isLoading ? (
            <div className="flex min-h-40 items-center justify-center">
              <Spinner className="size-6 text-teal" />
            </div>
          ) : orders.length === 0 ? (
            <Empty className="border border-dashed border-hairline">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-teal-soft text-teal">
                  <Package aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No orders yet</EmptyTitle>
                <EmptyDescription>
                  When a buyer orders one of your listings, it will appear here
                  with its delivery status.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-hairline hover:bg-transparent">
                  <TableHead className={HEAD_CLASS}>Order</TableHead>
                  <TableHead className={HEAD_CLASS}>Listing</TableHead>
                  <TableHead className={HEAD_CLASS}>Buyer</TableHead>
                  <TableHead className={HEAD_CLASS}>Placed</TableHead>
                  <TableHead className={cn(HEAD_CLASS, "text-right")}>
                    Total
                  </TableHead>
                  <TableHead className={cn(HEAD_CLASS, "text-right")}>
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id} className="border-hairline">
                    <TableCell className="py-4 pl-0 text-xs font-bold text-workspace">
                      {orderNumber(order.id)}
                    </TableCell>
                    <TableCell className="max-w-56 py-4 text-xs text-subtle">
                      <span className="line-clamp-1">
                        {order.listingTitle || "Unknown listing"}
                      </span>
                      <span className="text-[10px] text-subtle/80">
                        × {order.quantity}
                      </span>
                    </TableCell>
                    <TableCell className="max-w-44 py-4 text-xs text-subtle">
                      <span className="line-clamp-1">
                        {order.buyerName || "Unknown buyer"}
                      </span>
                      <span className="line-clamp-1 text-[10px] text-subtle/80">
                        {order.buyerEmail || order.buyerId}
                      </span>
                    </TableCell>
                    <TableCell className="py-4 text-xs text-subtle">
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell className="py-4 text-right text-xs font-semibold text-workspace">
                      {formatPrice(order.totalPrice)}
                    </TableCell>
                    <TableCell className="py-4 pr-0">
                      <div className="flex items-center justify-end gap-2">
                        <Badge
                          className={cn(
                            "h-6 rounded-full px-2.5 text-[11px] font-semibold",
                            STATUS_STYLES[order.status]
                          )}
                        >
                          {ORDER_STATUS_LABELS[order.status]}
                        </Badge>
                        <NativeSelect
                          value={order.status}
                          disabled={busyId === order.id}
                          onChange={(event) =>
                            void handleStatusChange(
                              order,
                              event.target.value as OrderStatus
                            )
                          }
                          aria-label={`Update status of order ${orderNumber(order.id)}`}
                          className="h-8 w-32 text-xs"
                        >
                          {ORDER_STATUSES.map((status) => (
                            <NativeSelectOption key={status} value={status}>
                              {ORDER_STATUS_LABELS[status]}
                            </NativeSelectOption>
                          ))}
                        </NativeSelect>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export { SellerOrdersPanel };
