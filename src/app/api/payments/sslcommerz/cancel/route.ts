import { ObjectId } from "mongodb";

import {
  paymentRedirect,
  safeReturnTo,
  setOrderPaymentUnlessPaid,
} from "@/features/payment/server";

/** SSLCommerz redirects here when the buyer cancels checkout. */
export async function POST(request: Request) {
  const returnTo = safeReturnTo(
    new URL(request.url).searchParams.get("returnTo")
  );
  const form = await request.formData().catch(() => null);
  const tranId = String(form?.get("tran_id") ?? "").trim();

  if (ObjectId.isValid(tranId)) {
    await setOrderPaymentUnlessPaid(tranId, {
      paymentStatus: "cancelled",
    }).catch(() => {});
  }

  return paymentRedirect(request, returnTo, "cancelled");
}
