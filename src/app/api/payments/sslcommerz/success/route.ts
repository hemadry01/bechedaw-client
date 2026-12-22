import { ObjectId } from "mongodb";

import {
  getOrderById,
  paymentRedirect,
  safeReturnTo,
  setOrderPayment,
} from "@/features/payment/server";
import { validateSslcommerzPayment } from "@/features/payment/sslcommerz";

/**
 * SSLCommerz redirects here after checkout.
 * The payment is only marked as paid after the gateway validates `val_id` and
 * the validated amount matches the order total.
 */
export async function POST(request: Request) {
  const returnTo = safeReturnTo(
    new URL(request.url).searchParams.get("returnTo")
  );
  const form = await request.formData().catch(() => null);

  if (!form) return paymentRedirect(request, returnTo, "failed");

  const valId = String(form.get("val_id") ?? "").trim();
  const tranId = String(form.get("tran_id") ?? "").trim();

  if (!valId || !ObjectId.isValid(tranId)) {
    return paymentRedirect(request, returnTo, "failed");
  }

  const validation = await validateSslcommerzPayment(valId);

  if (!validation.valid || validation.tranId !== tranId) {
    return paymentRedirect(request, returnTo, "failed");
  }

  try {
    const order = await getOrderById(tranId);
    const expected = Number(order?.totalPrice);
    const paid = validation.amount;

    if (
      !order ||
      !Number.isFinite(expected) ||
      paid === undefined ||
      Math.abs(paid - expected) > 1
    ) {
      return paymentRedirect(request, returnTo, "failed");
    }

    await setOrderPayment(tranId, {
      paymentStatus: "paid",
      paymentMethod: validation.method ?? "SSLCommerz",
      transactionId: tranId,
      paymentValId: valId,
      paidAt: new Date().toISOString(),
    });

    return paymentRedirect(request, returnTo, "success");
  } catch {
    return paymentRedirect(request, returnTo, "failed");
  }
}
