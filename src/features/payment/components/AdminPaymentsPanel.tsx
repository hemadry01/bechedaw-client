"use client";

import * as React from "react";
import { CreditCard, Eye, RefreshCw } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { fetchAllPayments } from "../admin-client";
import { summarizePayments } from "../admin-mappers";
import {
  PAYMENT_RECORD_STATUSES,
  PAYMENT_RECORD_STATUS_LABELS,
  type PaymentRecord,
  type PaymentRecordStatus,
} from "../admin-types";

const HEAD_CLASS =
  "text-[11px] font-bold tracking-[0.08em] text-subtle uppercase";

const PRICE_FORMAT = new Intl.NumberFormat("en-US");
const DATE_FORMAT = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
const DATE_TIME_FORMAT = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
});

const STATUS_STYLES: Record<PaymentRecordStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  completed: "bg-teal-soft text-teal",
  failed: "bg-destructive/10 text-destructive",
  cancelled: "bg-slate-100 text-slate-600",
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

function paymentNumber(id: string): string {
  return `#${id.slice(-8).toUpperCase()}`;
}

function orderNumber(id?: string): string {
  return id ? `#${id.slice(-8).toUpperCase()}` : "—";
}

function StatusBadge({ status }: { status: PaymentRecordStatus }) {
  return (
    <Badge
      className={cn(
        "h-6 rounded-full px-2.5 text-[11px] font-semibold",
        STATUS_STYLES[status]
      )}
    >
      {PAYMENT_RECORD_STATUS_LABELS[status]}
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
 * Admin payment monitor: lists every payment transaction from the backend
 * payment API, with buyer/order context, verification status and gateway
 * transaction details.
 */
function AdminPaymentsPanel() {
  const [payments, setPayments] = React.useState<PaymentRecord[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [viewing, setViewing] = React.useState<PaymentRecord | null>(null);

  const load = React.useCallback(async () => {
    const result = await fetchAllPayments();

    setPayments(result.payments);
    setError(result.error ?? null);
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    let active = true;

    fetchAllPayments().then((result) => {
      if (!active) return;

      setPayments(result.payments);
      setError(result.error ?? null);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const summary = React.useMemo(() => summarizePayments(payments), [payments]);

  const filteredPayments = React.useMemo(() => {
    const search = query.trim().toLowerCase();

    return payments.filter((payment) => {
      if (statusFilter !== "all" && payment.status !== statusFilter) {
        return false;
      }

      if (!search) return true;

      return [
        payment.id,
        payment.transactionId,
        payment.bankTransactionId,
        payment.orderId,
        payment.buyerName,
        payment.buyerEmail,
        payment.listingTitle,
        payment.sellerName,
        payment.sellerEmail,
        payment.paymentMethod,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search));
    });
  }, [payments, query, statusFilter]);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            Payments
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-subtle">
            Monitor every payment transaction across the marketplace. Review
            completed, pending, failed and cancelled gateway payments.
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
          {formatPrice(summary.completedAmount)} collected
        </Badge>
        <Badge className="h-7 rounded-full bg-amber-100 px-3 text-xs font-semibold text-amber-700">
          {summary.pending} pending
        </Badge>
        <Badge className="h-7 rounded-full bg-destructive/10 px-3 text-xs font-semibold text-destructive">
          {summary.failed} failed
        </Badge>
        <Badge className="h-7 rounded-full bg-slate-100 px-3 text-xs font-semibold text-slate-600">
          {summary.cancelled} cancelled
        </Badge>
      </div>

      <Card className="rounded-[18px] py-5 ring-hairline">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-7 pb-3">
          <h2 className="text-lg font-bold text-workspace">
            All transactions
          </h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search transaction, order, buyer or method…"
              aria-label="Search payments"
              className="h-9 sm:w-72"
            />
            <NativeSelect
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by payment status"
              className="sm:w-44"
            >
              <NativeSelectOption value="all">
                All statuses
              </NativeSelectOption>
              {PAYMENT_RECORD_STATUSES.map((status) => (
                <NativeSelectOption key={status} value={status}>
                  {PAYMENT_RECORD_STATUS_LABELS[status]}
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
              <AlertTitle>Could not load payments</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : payments.length === 0 ? (
            <Empty className="border border-dashed border-hairline">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-teal-soft text-teal">
                  <CreditCard aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No payments yet</EmptyTitle>
                <EmptyDescription>
                  Payment transactions buyers start on their orders will appear
                  here.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : filteredPayments.length === 0 ? (
            <Empty className="border border-dashed border-hairline">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-teal-soft text-teal">
                  <CreditCard aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No matching payments</EmptyTitle>
                <EmptyDescription>
                  Try a different search term or status filter.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-hairline hover:bg-transparent">
                  <TableHead className={`${HEAD_CLASS} pl-0`}>
                    Transaction
                  </TableHead>
                  <TableHead className={`${HEAD_CLASS} hidden sm:table-cell`}>
                    Order
                  </TableHead>
                  <TableHead className={`${HEAD_CLASS} hidden md:table-cell`}>
                    Buyer
                  </TableHead>
                  <TableHead className={HEAD_CLASS}>Amount</TableHead>
                  <TableHead className={`${HEAD_CLASS} hidden lg:table-cell`}>
                    Method
                  </TableHead>
                  <TableHead className={HEAD_CLASS}>Status</TableHead>
                  <TableHead className={`${HEAD_CLASS} pr-0 text-right`}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((payment) => (
                  <TableRow
                    key={payment.id}
                    className="border-hairline hover:bg-transparent"
                  >
                    <TableCell className="py-4 pl-0 whitespace-normal">
                      <p className="max-w-[180px] truncate font-mono text-[11px] font-semibold text-workspace">
                        {payment.transactionId}
                      </p>
                      <p className="text-[11px] whitespace-nowrap text-subtle">
                        {formatDate(payment.createdAt)}
                      </p>
                    </TableCell>
                    <TableCell className="hidden max-w-[200px] py-4 whitespace-normal sm:table-cell">
                      <p className="text-xs font-bold text-workspace">
                        {orderNumber(payment.orderId)}
                      </p>
                      <p className="truncate text-[11px] text-subtle">
                        {payment.listingTitle || "Unknown listing"}
                      </p>
                    </TableCell>
                    <TableCell className="hidden max-w-[180px] py-4 whitespace-normal md:table-cell">
                      <p className="truncate text-xs font-semibold text-workspace">
                        {payment.buyerName || "Unknown buyer"}
                      </p>
                      <p className="truncate text-[11px] text-subtle">
                        {payment.buyerEmail || payment.buyerId}
                      </p>
                    </TableCell>
                    <TableCell className="py-4 whitespace-nowrap">
                      <p className="text-xs font-bold text-workspace">
                        {formatPrice(payment.amount)}
                      </p>
                    </TableCell>
                    <TableCell className="hidden py-4 whitespace-normal lg:table-cell">
                      <p className="max-w-[140px] truncate text-xs font-semibold text-workspace">
                        {payment.paymentMethod || "SSLCommerz"}
                      </p>
                    </TableCell>
                    <TableCell className="py-4">
                      <StatusBadge status={payment.status} />
                    </TableCell>
                    <TableCell className="py-4 pr-0 text-right">
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        onClick={() => setViewing(payment)}
                        aria-label={`View payment ${paymentNumber(
                          payment.id
                        )}`}
                        className="border-hairline text-workspace hover:bg-teal-soft"
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                      </Button>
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
              Payment {viewing ? paymentNumber(viewing.id) : ""}
            </DialogTitle>
            <DialogDescription>
              {viewing
                ? `Started ${formatDateTime(viewing.createdAt)}`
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
                <Detail label="Transaction ID">
                  <span className="font-mono text-[10px]">
                    {viewing.transactionId}
                  </span>
                </Detail>
                <Detail label="Order">
                  {orderNumber(viewing.orderId)}
                  <span className="block font-mono text-[10px] text-subtle">
                    {viewing.orderId || "—"}
                  </span>
                </Detail>
                <Detail label="Buyer">
                  {viewing.buyerName || "Unknown buyer"}
                  <span className="block text-[11px] text-subtle">
                    {viewing.buyerEmail || viewing.buyerId || "—"}
                  </span>
                </Detail>
                <Detail label="Listing">
                  {viewing.listingTitle || "Unknown listing"}
                  <span className="block text-[11px] text-subtle">
                    {viewing.sellerName
                      ? `Seller: ${viewing.sellerName}`
                      : "—"}
                  </span>
                </Detail>
                <Detail label="Amount">
                  {formatPrice(viewing.amount)}
                </Detail>
                <Detail label="Method">
                  {viewing.paymentMethod || "SSLCommerz"}
                </Detail>
                <Detail label="Bank transaction">
                  <span className="font-mono text-[10px]">
                    {viewing.bankTransactionId || "—"}
                  </span>
                </Detail>
                <Detail label="Paid at">
                  {formatDateTime(viewing.paidAt)}
                </Detail>
                {viewing.returnTo ? (
                  <Detail label="Return path">{viewing.returnTo}</Detail>
                ) : null}
              </dl>

              {viewing.failureReason ? (
                <Alert
                  variant="destructive"
                  className="border-destructive/30 bg-destructive/5"
                >
                  <AlertTitle>Payment failure reason</AlertTitle>
                  <AlertDescription>{viewing.failureReason}</AlertDescription>
                </Alert>
              ) : null}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export { AdminPaymentsPanel };
