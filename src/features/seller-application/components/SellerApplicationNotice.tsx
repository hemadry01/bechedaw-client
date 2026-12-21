"use client";

import * as React from "react";
import Link from "next/link";
import { CircleAlert, Clock } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useSession } from "@/lib/auth-client";
import { getSellerStatus } from "../types";

/**
 * Buyer dashboard banner: explains that a seller application is pending or
 * was rejected, so the account is still a buyer account.
 */
function SellerApplicationNotice() {
  const { data: session } = useSession();
  const status = getSellerStatus(session?.user?.sellerStatus);

  if (status === "PENDING") {
    return (
      <Alert className="border-amber-300 bg-amber-50 text-ink">
        <Clock className="text-amber-600" aria-hidden="true" />
        <AlertTitle>Seller application under review</AlertTitle>
        <AlertDescription className="text-ink/75">
          You are still a buyer until an admin approves your application.{" "}
          <Link
            href="/dashboard/become-seller"
            className="font-semibold text-brand underline-offset-4 hover:underline"
          >
            View your application
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  if (status === "REJECTED") {
    return (
      <Alert className="border-slate-300 bg-slate-50 text-ink">
        <CircleAlert className="text-slate-500" aria-hidden="true" />
        <AlertTitle>Seller application was not approved</AlertTitle>
        <AlertDescription className="text-ink/75">
          Your account remains a buyer account. You can review the feedback
          and apply again.{" "}
          <Link
            href="/dashboard/become-seller"
            className="font-semibold text-brand underline-offset-4 hover:underline"
          >
            Reapply as a seller
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}

export { SellerApplicationNotice };
