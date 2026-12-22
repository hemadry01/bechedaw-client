"use client";

import * as React from "react";
import Link from "next/link";
import { Package, RefreshCw } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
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
import { fetchMyOrders } from "@/features/order/client";
import { summarizeOrders } from "@/features/order/mappers";
import {
  ORDER_STATUS_LABELS,
  type Order,
  type OrderStatus,
} from "@/features/order/types";
import { startSslcommerzPayment } from "@/features/payment/client";
import { PaymentStatusBadge } from "@/features/payment/components/PaymentStatusBadge";
import { canPayOrder } from "@/features/payment/types";
import { cn } from "@/lib/utils";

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

/** Alert shown when the gateway sent the buyer back to the dashboard. */
function PaymentNotice({ result }: { result?: string }) {
  if (result === "success") {
    return (
      <Alert className="border-teal/30 bg-teal-soft text-teal">
        <AlertTitle>Payment received</AlertTitle>
        <AlertDescription className="text-teal/80">
          Your payment was confirmed and your order is marked as paid.
        </AlertDescription>
      </Alert>
    );
  }

  if (result === "failed" || result === "cancelled") {
    return (
      <Alert className="border-slate-200 bg-slate-50 text-ink">
        <AlertTitle>
          {result === "cancelled" ? "Payment cancelled" : "Payment not completed"}
        </AlertTitle>
        <AlertDescription className="text-ink/75">
          Your order is still saved. You can retry the payment below.
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}

function MyOrdersPanel({ paymentResult }: { paymentResult?: string }) {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [payingId, setPayingId] = React.useState<string | null>(null);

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

  async function handlePay(order: Order) {
    if (payingId) return;

    setPayingId(order.id);
    setActionError(null);

    const result = await startSslcommerzPayment(order.id);

    setPayingId(null);

    if (!result.gatewayUrl) {
      setActionError(result.error ?? "Payment could not be started.");
      return;
    }

    window.location.assign(result.gatewayUrl);
  }

  const summary = React.useMemo(() => summarizeOrders(orders), [orders]);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            My orders
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-subtle">
            Review the orders you have placed and their status.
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

      <PaymentNotice result={paymentResult} />

      <div className="flex flex-wrap gap-2.5">
        <Badge className="h-7 rounded-full bg-teal-soft px-3 text-xs font-semibold text-teal">
          {summary.total} total
        </Badge>
        <Badge className="h-7 rounded-full bg-slate-100 px-3 text-xs font-semibold text-slate-600">
          {formatPrice(summary.revenue)} spent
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
          <AlertTitle>Could not start the payment</AlertTitle>
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      )}

      {loadError && (
        <Alert className="border-slate-200 bg-slate-50 text-ink">
          <AlertTitle>Could not load your orders</AlertTitle>
          <AlertDescription className="text-ink/75">
            {loadError}
          </AlertDescription>
        </Alert>
      )}

      <Card className="rounded-[18px] py-5 ring-hairline">
        <CardHeader className="px-7 pb-3">
          <h2 className="text-lg font-bold text-workspace">Order history</h2>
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
                  When you place an order, it will appear here so you can follow
                  its progress.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  render={<Link href="/listings" />}
                  className="h-10 rounded-lg bg-teal px-4 text-sm font-semibold text-white hover:bg-teal/90"
                >
                  Browse listings
                </Button>
              </EmptyContent>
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
                  <TableHead className={cn(HEAD_CLASS, "text-right")}>
                    Payment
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
                      <Link
                        href={`/listings/${order.listingId}`}
                        className="line-clamp-1 font-medium text-workspace hover:text-teal"
                      >
                        {order.listingTitle || "Unknown listing"}
                      </Link>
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
                    <TableCell className="py-4 text-right">
                      <Badge
                        className={cn(
                          "h-6 rounded-full px-2.5 text-[11px] font-semibold",
                          STATUS_STYLES[order.status]
                        )}
                      >
                        {ORDER_STATUS_LABELS[order.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4 pr-0 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <PaymentStatusBadge status={order.paymentStatus} />
                        {order.status !== "cancelled" &&
                        canPayOrder(order.paymentStatus) ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => void handlePay(order)}
                            disabled={payingId === order.id}
                            className="h-7 rounded-full border-hairline px-2.5 text-[11px] font-semibold"
                          >
                            {payingId === order.id ? (
                              <Spinner className="size-3" />
                            ) : null}
                            {order.paymentStatus === "unpaid" ? "Pay" : "Retry"}
                          </Button>
                        ) : null}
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

export { MyOrdersPanel };
