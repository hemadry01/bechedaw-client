"use client";

import * as React from "react";
import Link from "next/link";
import { RefreshCw, ShoppingBag } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { PendingOrders } from "@/features/order/components/PendingOrders";
import { usePendingOrdersActions } from "@/features/order/components/use-pending-orders";
import { canPayOrder } from "@/features/payment/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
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
import { fetchMyOrders } from "../client";
import {
  ORDER_STATUS_LABELS,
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

function MyPurchasesPanel({ addedToPending }: { addedToPending?: boolean }) {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  const actions = usePendingOrdersActions({
    returnTo: "/dashboard/seller/purchases",
    onOrderUpdated: (orderId, quantity, totalPrice) => {
      setOrders((current) =>
        current.map((order) =>
          order.id === orderId ? { ...order, quantity, totalPrice } : order
        )
      );
    },
    onOrderCancelled: (orderId) => {
      setOrders((current) =>
        current.map((order) =>
          order.id === orderId
            ? { ...order, status: "cancelled", paymentStatus: "cancelled" }
            : order
        )
      );
    },
  });

  const load = React.useCallback(async () => {
    const result = await fetchMyOrders();
    setOrders(result.orders);
    setLoadError(result.error ?? null);
  }, []);

  React.useEffect(() => {
    let active = true;

    fetchMyOrders().then((result) => {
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

  const pendingOrders = orders.filter(
    (order) => order.status === "pending" && canPayOrder(order.paymentStatus)
  );

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            Purchases
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-subtle">
            Items you bought from other sellers on Bechedaw.com.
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

      {addedToPending ? (
        <Alert className="border-amber-200 bg-amber-50 text-amber-800">
          <AlertTitle>Added to pending items</AlertTitle>
          <AlertDescription className="text-amber-800/80">
            Your item is saved as pending below. Adjust the quantity and proceed
            with payment when you are ready.
          </AlertDescription>
        </Alert>
      ) : null}

      {loadError && (
        <Alert className="border-slate-200 bg-slate-50 text-ink">
          <AlertTitle>Could not load your purchases</AlertTitle>
          <AlertDescription className="text-ink/75">{loadError}</AlertDescription>
        </Alert>
      )}

      <PendingOrders
        orders={pendingOrders}
        busyOrderId={actions.busyOrderId}
        savingOrderId={actions.savingOrderId}
        cancellingOrderId={actions.cancellingOrderId}
        error={actions.actionError}
        onQuantityChange={actions.saveQuantity}
        onPay={actions.pay}
        onCancel={actions.cancel}
      />

      <Card className="rounded-[18px] py-5 ring-hairline">
        <CardHeader className="px-7 pb-3">
          <h2 className="text-lg font-bold text-workspace">My purchases</h2>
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
                  <ShoppingBag aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No purchases yet</EmptyTitle>
                <EmptyDescription>
                  When you buy an item, it will appear here so you can track the
                  purchase.
                </EmptyDescription>
              </EmptyHeader>
              <Button
                render={<Link href="/listings" />}
                className="h-10 rounded-lg bg-teal px-4 text-sm font-semibold text-white hover:bg-teal/90"
              >
                Browse listings
              </Button>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-hairline hover:bg-transparent">
                  <TableHead className={HEAD_CLASS}>Order</TableHead>
                  <TableHead className={HEAD_CLASS}>Item</TableHead>
                  <TableHead className={HEAD_CLASS}>Seller</TableHead>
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
                        {order.sellerName || "Unknown seller"}
                      </span>
                      <span className="line-clamp-1 text-[10px] text-subtle/80">
                        {order.sellerEmail || order.sellerId}
                      </span>
                    </TableCell>
                    <TableCell className="py-4 text-xs text-subtle">
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell className="py-4 text-right text-xs font-semibold text-workspace">
                      {formatPrice(order.totalPrice)}
                    </TableCell>
                    <TableCell className="py-4 pr-0 text-right">
                      <Badge
                        className={cn(
                          "h-6 rounded-full px-2.5 text-[11px] font-semibold",
                          STATUS_STYLES[order.status]
                        )}
                      >
                        {ORDER_STATUS_LABELS[order.status]}
                      </Badge>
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

export { MyPurchasesPanel };
