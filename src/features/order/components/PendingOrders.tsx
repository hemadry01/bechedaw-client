"use client";

import Link from "next/link";
import { Minus, Plus } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { MAX_ORDER_QUANTITY, type Order } from "@/features/order/types";
import { cn } from "@/lib/utils";

const PRICE_FORMAT = new Intl.NumberFormat("en-US");

function formatPrice(value: number): string {
  return `৳ ${PRICE_FORMAT.format(value)}`;
}

type PendingOrdersProps = {
  orders: Order[];
  busyOrderId: string | null;
  savingOrderId: string | null;
  cancellingOrderId?: string | null;
  error?: string | null;
  onQuantityChange: (order: Order, quantity: number) => Promise<boolean>;
  onPay: (order: Order) => Promise<void>;
  onCancel?: (order: Order) => Promise<void>;
};

/** Pending items a buyer can re-quantify, pay for, or cancel from their dashboard. */
export function PendingOrders({
  orders,
  busyOrderId,
  savingOrderId,
  cancellingOrderId = null,
  error,
  onQuantityChange,
  onPay,
  onCancel,
}: PendingOrdersProps) {
  if (orders.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      {error ? (
        <Alert
          variant="destructive"
          className="border-destructive/30 bg-destructive/5"
        >
          <AlertTitle>Could not update the pending item</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <Card className="rounded-[18px] py-5 ring-hairline">
        <CardHeader className="px-7 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-workspace">Pending items</h2>
            <Badge className="h-6 rounded-full bg-amber-100 px-2.5 text-[11px] font-semibold text-amber-700">
              {orders.length}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-subtle">
            Adjust the quantity and proceed with payment when you are ready.
          </p>
        </CardHeader>

        <CardContent className="px-7">
          <ul className="divide-y divide-hairline">
            {orders.map((order) => {
              const isSaving = savingOrderId === order.id;
              const isPaying = busyOrderId === order.id;
              const isCancelling = cancellingOrderId === order.id;
              const paymentInProgress = order.paymentStatus === "pending";
              const isBusy = isSaving || isPaying || isCancelling;
              const unitPrice = order.quantity > 0
                ? order.totalPrice / order.quantity
                : 0;

              return (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/listings/${order.listingId}`}
                      className="line-clamp-1 text-sm font-semibold text-workspace hover:text-teal"
                    >
                      {order.listingTitle || "Unknown listing"}
                    </Link>
                    <p className="mt-1 text-xs text-subtle">
                      {formatPrice(unitPrice)} each · Order #
                      {order.id.slice(-8).toUpperCase()}
                      {paymentInProgress
                        ? " · Payment in progress"
                        : null}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div
                      role="group"
                      aria-label={`Quantity for ${order.listingTitle || "pending item"}`}
                      className="inline-flex h-9 items-center rounded-lg border border-hairline bg-white"
                    >
                      <button
                        type="button"
                        aria-label={`Decrease quantity for ${order.listingTitle || "pending item"}`}
                        disabled={isBusy || paymentInProgress || order.quantity <= 1}
                        onClick={() =>
                          void onQuantityChange(order, order.quantity - 1)
                        }
                        className="flex size-9 items-center justify-center rounded-l-lg text-workspace transition-colors outline-none hover:bg-teal-soft focus-visible:ring-3 focus-visible:ring-teal/25 disabled:pointer-events-none disabled:opacity-40"
                      >
                        <Minus className="size-4" aria-hidden="true" />
                      </button>
                      <span
                        aria-live="polite"
                        className="flex w-10 items-center justify-center text-sm font-semibold text-workspace"
                      >
                        {isSaving ? (
                          <Spinner className="size-3.5 text-teal" />
                        ) : (
                          order.quantity
                        )}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity for ${order.listingTitle || "pending item"}`}
                        disabled={
                          isBusy ||
                          paymentInProgress ||
                          order.quantity >= MAX_ORDER_QUANTITY
                        }
                        onClick={() =>
                          void onQuantityChange(order, order.quantity + 1)
                        }
                        className="flex size-9 items-center justify-center rounded-r-lg text-workspace transition-colors outline-none hover:bg-teal-soft focus-visible:ring-3 focus-visible:ring-teal/25 disabled:pointer-events-none disabled:opacity-40"
                      >
                        <Plus className="size-4" aria-hidden="true" />
                      </button>
                    </div>

                    <span
                      className={cn(
                        "min-w-20 text-right text-sm font-bold text-workspace"
                      )}
                    >
                      {formatPrice(order.totalPrice)}
                    </span>

                    <Button
                      type="button"
                      disabled={isBusy || paymentInProgress}
                      onClick={() => void onPay(order)}
                      className="h-9 rounded-lg bg-teal px-4 text-xs font-semibold text-white hover:bg-teal/90"
                    >
                      {isPaying ? <Spinner className="size-3.5" /> : null}
                      {isPaying ? "Starting…" : "Pay now"}
                    </Button>

                    {onCancel ? (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isBusy || paymentInProgress}
                        onClick={() => void onCancel(order)}
                        className="h-9 rounded-lg border-destructive/30 px-4 text-xs font-semibold text-destructive hover:bg-destructive/5 hover:text-destructive"
                      >
                        {isCancelling ? <Spinner className="size-3.5" /> : null}
                        {isCancelling ? "Cancelling…" : "Cancel"}
                      </Button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
