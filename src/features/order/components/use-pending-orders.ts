"use client";

import * as React from "react";

import { cancelOrder, updateOrderQuantity } from "@/features/order/client";
import { MAX_ORDER_QUANTITY, type Order } from "@/features/order/types";
import { startSslcommerzPayment } from "@/features/payment/client";

type PendingOrdersActionsOptions = {
  /** Where SSLCommerz should return the buyer after checkout. */
  returnTo?: string;
  /** Called after a quantity change was saved on the server. */
  onOrderUpdated?: (
    orderId: string,
    quantity: number,
    totalPrice: number
  ) => void;
  /** Called after a pending order was cancelled on the server. */
  onOrderCancelled?: (orderId: string) => void;
};

/**
 * Shared quantity-adjustment and payment actions for pending orders.
 * Quantity is saved immediately so the payment always uses the stored total.
 */
export function usePendingOrdersActions(options?: PendingOrdersActionsOptions) {
  const [busyOrderId, setBusyOrderId] = React.useState<string | null>(null);
  const [savingOrderId, setSavingOrderId] = React.useState<string | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = React.useState<
    string | null
  >(null);
  const [actionError, setActionError] = React.useState<string | null>(null);

  const returnTo = options?.returnTo;
  const onOrderUpdated = options?.onOrderUpdated;
  const onOrderCancelled = options?.onOrderCancelled;

  async function saveQuantity(
    order: Order,
    quantity: number
  ): Promise<boolean> {
    if (
      quantity === order.quantity ||
      quantity < 1 ||
      quantity > MAX_ORDER_QUANTITY ||
      order.paymentStatus === "pending" ||
      busyOrderId ||
      savingOrderId ||
      cancellingOrderId
    ) {
      return false;
    }

    setSavingOrderId(order.id);
    setActionError(null);

    const result = await updateOrderQuantity(order.id, quantity);

    setSavingOrderId(null);

    if (
      result.error ||
      !Number.isFinite(result.quantity) ||
      !Number.isFinite(result.totalPrice)
    ) {
      setActionError(result.error ?? "The quantity could not be updated.");
      return false;
    }

    onOrderUpdated?.(order.id, result.quantity!, result.totalPrice!);
    return true;
  }

  async function pay(order: Order) {
    if (busyOrderId || savingOrderId || cancellingOrderId) return;

    setBusyOrderId(order.id);
    setActionError(null);

    const result = await startSslcommerzPayment(order.id, { returnTo });

    setBusyOrderId(null);

    if (!result.gatewayUrl) {
      setActionError(result.error ?? "Payment could not be started.");
      return;
    }

    window.location.assign(result.gatewayUrl);
  }

  async function cancel(order: Order) {
    if (busyOrderId || savingOrderId || cancellingOrderId) return;

    setCancellingOrderId(order.id);
    setActionError(null);

    const result = await cancelOrder(order.id);

    setCancellingOrderId(null);

    if (result.error) {
      setActionError(result.error);
      return;
    }

    onOrderCancelled?.(order.id);
  }

  return {
    busyOrderId,
    savingOrderId,
    cancellingOrderId,
    actionError,
    saveQuantity,
    pay,
    cancel,
  };
}
