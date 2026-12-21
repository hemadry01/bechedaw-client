"use client";

import * as React from "react";
import {
  Ban,
  Eye,
  Package,
  RefreshCw,
  ShoppingBag,
  Trash2,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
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
import { deleteOrder, fetchAllOrders, updateOrderStatus } from "../client";
import { summarizeOrders } from "../mappers";
import {
  isOrderStatus,
  ORDER_STATUS_LABELS,
  ORDER_STATUSES,
  type Order,
  type OrderStatus,
} from "../types";

const HEAD_CLASS =
  "text-[11px] font-bold tracking-[0.08em] text-subtle uppercase";

const PRICE_FORMAT = new Intl.NumberFormat("en-US");
const DATE_FORMAT = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
const DATE_TIME_FORMAT = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
});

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

function formatDateTime(value?: string): string {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "—" : DATE_TIME_FORMAT.format(date);
}

function orderNumber(id: string): string {
  return `#${id.slice(-8).toUpperCase()}`;
}

function canCancel(order: Order): boolean {
  return order.status !== "cancelled" && order.status !== "delivered";
}

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge
      className={cn(
        "h-6 rounded-full px-2.5 text-[11px] font-semibold",
        STATUS_STYLES[status]
      )}
    >
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  );
}

function Detail({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[11px] font-bold tracking-[0.08em] text-subtle uppercase">
        {label}
      </dt>
      <dd className="text-xs font-medium break-words text-workspace">
        {children}
      </dd>
    </div>
  );
}

/**
 * Admin order manager: lists every order from the Bechedaw order API, lets
 * admins move it through its statuses, cancel it, or delete it permanently.
 */
function AdminOrdersPanel() {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [viewing, setViewing] = React.useState<Order | null>(null);
  const [deleting, setDeleting] = React.useState<Order | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const load = React.useCallback(async () => {
    const result = await fetchAllOrders();
    setOrders(result.orders);
    setError(result.error ?? null);
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    let active = true;

    fetchAllOrders().then((result) => {
      if (!active) return;
      setOrders(result.orders);
      setError(result.error ?? null);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  async function handleStatusChange(order: Order, status: OrderStatus) {
    if (order.status === status) return;

    setBusyId(order.id);
    setActionError(null);

    const result = await updateOrderStatus(order.id, status);

    setBusyId(null);

    if (result.error) {
      setActionError(result.error);
      return;
    }

    const apply = (item: Order): Order =>
      item.id === order.id
        ? { ...item, status, updatedAt: new Date().toISOString() }
        : item;

    setOrders((current) => current.map(apply));
    setViewing((current) => (current ? apply(current) : current));
  }

  async function handleDelete() {
    if (!deleting) return;

    setIsDeleting(true);
    setActionError(null);

    const removedId = deleting.id;
    const result = await deleteOrder(removedId);

    setIsDeleting(false);

    if (result.error) {
      setActionError(result.error);
      setDeleting(null);
      return;
    }

    setDeleting(null);
    setViewing((current) => (current?.id === removedId ? null : current));
    setOrders((current) => current.filter((order) => order.id !== removedId));
  }

  const summary = React.useMemo(() => summarizeOrders(orders), [orders]);

  const filteredOrders = React.useMemo(() => {
    const search = query.trim().toLowerCase();

    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) {
        return false;
      }

      if (!search) return true;

      return [
        order.id,
        order.listingId,
        order.listingTitle,
        order.buyerName,
        order.buyerEmail,
        order.sellerName,
        order.sellerEmail,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search));
    });
  }, [orders, query, statusFilter]);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            Orders
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-subtle">
            Follow every order across the marketplace. Move it through its
            statuses, cancel it, or delete it permanently.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setIsLoading(true);
            void load();
          }}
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

      <Card className="rounded-[18px] py-5 ring-hairline">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-7 pb-3">
          <h2 className="text-lg font-bold text-workspace">All orders</h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search order, listing, buyer or seller…"
              aria-label="Search orders"
              className="h-9 sm:w-72"
            />
            <NativeSelect
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by status"
              className="sm:w-40"
            >
              <NativeSelectOption value="all">All statuses</NativeSelectOption>
              {ORDER_STATUSES.map((status) => (
                <NativeSelectOption key={status} value={status}>
                  {ORDER_STATUS_LABELS[status]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        </CardHeader>
        <CardContent className="px-7">
          {isLoading ? (
            <div className="flex min-h-40 items-center justify-center">
              <Spinner className="size-6 text-teal" />
            </div>
          ) : error ? (
            <Alert
              variant="destructive"
              className="border-destructive/30 bg-destructive/5"
            >
              <AlertTitle>Could not load orders</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : orders.length === 0 ? (
            <Empty className="border border-dashed border-hairline">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-teal-soft text-teal">
                  <ShoppingBag aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No orders yet</EmptyTitle>
                <EmptyDescription>
                  Orders buyers place on listings will appear here.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : filteredOrders.length === 0 ? (
            <Empty className="border border-dashed border-hairline">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-teal-soft text-teal">
                  <Package aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No matching orders</EmptyTitle>
                <EmptyDescription>
                  Try a different search term or status filter.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-hairline hover:bg-transparent">
                  <TableHead className={`${HEAD_CLASS} pl-0`}>Order</TableHead>
                  <TableHead className={`${HEAD_CLASS} hidden sm:table-cell`}>
                    Listing
                  </TableHead>
                  <TableHead className={`${HEAD_CLASS} hidden md:table-cell`}>
                    Buyer
                  </TableHead>
                  <TableHead className={`${HEAD_CLASS} hidden lg:table-cell`}>
                    Seller
                  </TableHead>
                  <TableHead className={HEAD_CLASS}>Total</TableHead>
                  <TableHead className={HEAD_CLASS}>Status</TableHead>
                  <TableHead className={`${HEAD_CLASS} pr-0 text-right`}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow
                    key={order.id}
                    className="border-hairline hover:bg-transparent"
                  >
                    <TableCell className="py-4 pl-0 whitespace-normal">
                      <p className="text-xs font-bold text-workspace">
                        {orderNumber(order.id)}
                      </p>
                      <p className="text-[11px] whitespace-nowrap text-subtle">
                        {formatDate(order.createdAt)}
                      </p>
                    </TableCell>
                    <TableCell className="hidden max-w-[220px] py-4 whitespace-normal sm:table-cell">
                      <p className="truncate text-xs font-semibold text-workspace">
                        {order.listingTitle || "Unknown listing"}
                      </p>
                      <p className="truncate font-mono text-[10px] text-subtle">
                        #{order.listingId.slice(-8)}
                      </p>
                    </TableCell>
                    <TableCell className="hidden max-w-[180px] py-4 whitespace-normal md:table-cell">
                      <p className="truncate text-xs font-semibold text-workspace">
                        {order.buyerName || "Unknown buyer"}
                      </p>
                      <p className="truncate text-[11px] text-subtle">
                        {order.buyerEmail || order.buyerId}
                      </p>
                    </TableCell>
                    <TableCell className="hidden max-w-[180px] py-4 whitespace-normal lg:table-cell">
                      <p className="truncate text-xs font-semibold text-workspace">
                        {order.sellerName || "Unknown seller"}
                      </p>
                      <p className="truncate text-[11px] text-subtle">
                        {order.sellerEmail || order.sellerId}
                      </p>
                    </TableCell>
                    <TableCell className="py-4 whitespace-nowrap">
                      <p className="text-xs font-bold text-workspace">
                        {formatPrice(order.totalPrice)}
                      </p>
                      <p className="text-[11px] text-subtle">
                        × {order.quantity}
                      </p>
                    </TableCell>
                    <TableCell className="py-4">
                      {busyId === order.id ? (
                        <span
                          className={cn(
                            "flex h-8 w-[128px] items-center justify-center rounded-full",
                            STATUS_STYLES[order.status]
                          )}
                        >
                          <Spinner className="size-3.5" />
                        </span>
                      ) : (
                        <NativeSelect
                          value={order.status}
                          onChange={(event) => {
                            const next = event.target.value;

                            if (isOrderStatus(next)) {
                              void handleStatusChange(order, next);
                            }
                          }}
                          aria-label={`Status for order ${orderNumber(
                            order.id
                          )}`}
                          className={cn(
                            "h-8 w-[128px] rounded-full text-[11px] font-semibold",
                            "[&_select]:h-8 [&_select]:rounded-full [&_select]:border-transparent [&_select]:px-2.5 [&_select]:text-[11px] [&_select]:font-semibold",
                            STATUS_STYLES[order.status]
                          )}
                        >
                          {ORDER_STATUSES.map((status) => (
                            <NativeSelectOption key={status} value={status}>
                              {ORDER_STATUS_LABELS[status]}
                            </NativeSelectOption>
                          ))}
                        </NativeSelect>
                      )}
                    </TableCell>
                    <TableCell className="py-4 pr-0 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          onClick={() => setViewing(order)}
                          aria-label={`View order ${orderNumber(order.id)}`}
                          className="border-hairline text-workspace hover:bg-teal-soft"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                        </Button>
                        {canCancel(order) ? (
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="outline"
                            onClick={() =>
                              void handleStatusChange(order, "cancelled")
                            }
                            disabled={busyId === order.id}
                            aria-label={`Cancel order ${orderNumber(order.id)}`}
                            className="border-amber-200 text-amber-700 hover:bg-amber-100"
                          >
                            <Ban className="size-3.5" aria-hidden="true" />
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          onClick={() => setDeleting(order)}
                          aria-label={`Delete order ${orderNumber(order.id)}`}
                          className="border-destructive/30 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(viewing)}
        onOpenChange={(open) => {
          if (!open) setViewing(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Order {viewing ? orderNumber(viewing.id) : ""}
            </DialogTitle>
            <DialogDescription>
              {viewing
                ? `Placed ${formatDateTime(viewing.createdAt)}`
                : undefined}
            </DialogDescription>
          </DialogHeader>
          {viewing ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={viewing.status} />
                <span className="text-[11px] text-subtle">
                  Updated {formatDateTime(viewing.updatedAt)}
                </span>
              </div>

              <dl className="grid grid-cols-1 gap-4 rounded-xl bg-canvas p-4 sm:grid-cols-2">
                <Detail label="Listing">
                  {viewing.listingTitle || "Unknown listing"}
                  <span className="block font-mono text-[10px] text-subtle">
                    #{viewing.listingId}
                  </span>
                </Detail>
                <Detail label="Quantity">{viewing.quantity}</Detail>
                <Detail label="Buyer">
                  {viewing.buyerName || "Unknown buyer"}
                  <span className="block text-[11px] text-subtle">
                    {viewing.buyerEmail || viewing.buyerId}
                  </span>
                </Detail>
                <Detail label="Seller">
                  {viewing.sellerName || "Unknown seller"}
                  <span className="block text-[11px] text-subtle">
                    {viewing.sellerEmail || viewing.sellerId}
                  </span>
                </Detail>
                <Detail label="Total">{formatPrice(viewing.totalPrice)}</Detail>
                <Detail label="Order ID">
                  <span className="font-mono text-[10px]">{viewing.id}</span>
                </Detail>
              </dl>

              <div className="flex flex-wrap justify-end gap-2">
                {canCancel(viewing) ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      void handleStatusChange(viewing, "cancelled")
                    }
                    disabled={busyId === viewing.id}
                    className="gap-1.5 border-amber-200 text-amber-700 hover:bg-amber-100"
                  >
                    {busyId === viewing.id ? (
                      <Spinner className="size-3.5" />
                    ) : (
                      <Ban className="size-3.5" aria-hidden="true" />
                    )}
                    Cancel order
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setViewing(null);
                    setDeleting(viewing);
                  }}
                  className="gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Delete order
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleting(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete order?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting
                ? `Order ${orderNumber(
                    deleting.id
                  )} (${formatPrice(
                    deleting.totalPrice
                  )}) will be removed permanently. To keep the record, cancel it instead.`
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              className="gap-2 bg-destructive text-white hover:bg-destructive/90"
            >
              {isDeleting ? <Spinner className="size-4" /> : null}
              Delete order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export { AdminOrdersPanel };
