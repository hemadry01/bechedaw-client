"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Info, Store, XCircle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { fetchMySellerApplications } from "@/features/seller-application/client";
import { SellerApplicationForm } from "@/features/seller-application/components/SellerApplicationForm";
import {
  getSellerStatus,
  type SellerApplication,
  type SellerStatus,
} from "@/features/seller-application/types";
import { useSession } from "@/lib/auth-client";
import { getUserRole } from "@/lib/user-role";

function latestOf(applications: SellerApplication[]) {
  return applications.reduce<SellerApplication | null>((latest, current) => {
    if (!latest) return current;
    return new Date(current.createdAt).getTime() >
      new Date(latest.createdAt).getTime()
      ? current
      : latest;
  }, null);
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

const BecomeSellerPage = () => {
  const { data: session, refetch } = useSession();
  const role = getUserRole(session?.user?.role);
  const sessionStatus = getSellerStatus(session?.user?.sellerStatus);

  const [applications, setApplications] = React.useState<SellerApplication[]>(
    []
  );
  const [isLoading, setIsLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    const result = await fetchMySellerApplications();
    setApplications(result.applications);
    setLoadError(result.error ?? null);
  }, []);

  React.useEffect(() => {
    let active = true;

    fetchMySellerApplications().then((result) => {
      if (!active) return;
      setApplications(result.applications);
      setLoadError(result.error ?? null);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const latestApplication = latestOf(applications);
  const applicationStatus: SellerStatus = latestApplication
    ? (latestApplication.status.toUpperCase() as SellerStatus)
    : "NOT_APPLIED";
  const status: SellerStatus =
    role === "SELL"
      ? "APPROVED"
      : applicationStatus !== "NOT_APPLIED"
        ? applicationStatus
        : sessionStatus;

  async function handleSubmitted() {
    setNotice(
      "Your seller application was submitted. An admin will review it soon."
    );
    await refetch();
    await load();
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
          Become a seller
        </h1>
        <p className="mt-1.5 text-sm text-subtle">
          Apply to open your own shop on Bechedaw.
        </p>
      </header>

      <div className="flex flex-col gap-5">
        {notice && (
          <Alert className="border-brand/30 bg-brand-soft text-ink">
            <CheckCircle2 className="text-brand" aria-hidden="true" />
            <AlertTitle>Application submitted</AlertTitle>
            <AlertDescription className="text-ink/75">
              {notice}
            </AlertDescription>
          </Alert>
        )}

        {loadError && (
          <Alert className="border-slate-200 bg-slate-50 text-ink">
            <Info className="text-brand" aria-hidden="true" />
            <AlertTitle>Could not load your application</AlertTitle>
            <AlertDescription className="text-ink/75">
              {loadError}
            </AlertDescription>
          </Alert>
        )}

        {isLoading ? (
          <div className="flex min-h-40 items-center justify-center">
            <Spinner className="size-6 text-brand" />
          </div>
        ) : status === "APPROVED" ? (
          <Card className="rounded-2xl ring-slate-200/80">
            <CardHeader className="px-6 pt-2 sm:px-8">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <CardTitle className="text-lg font-bold tracking-[-0.02em] text-ink">
                    You are a seller
                  </CardTitle>
                  <CardDescription>
                    Your application has been approved. Open your seller
                    dashboard to manage listings and sales.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-6 pb-8 sm:px-8">
              <Button
                render={<Link href="/dashboard/seller" />}
                className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
              >
                <Store className="size-4" aria-hidden="true" />
                Go to seller dashboard
              </Button>
            </CardContent>
          </Card>
        ) : status === "PENDING" ? (
          <Card className="rounded-2xl ring-slate-200/80">
            <CardHeader className="px-6 pt-2 sm:px-8">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                  <Clock className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <CardTitle className="text-lg font-bold tracking-[-0.02em] text-ink">
                    Application under review
                  </CardTitle>
                  <CardDescription>
                    You are still a buyer until an admin approves your seller
                    application. You can keep shopping meanwhile.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            {latestApplication && (
              <CardContent className="px-6 pb-8 sm:px-8">
                <dl className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Shop name
                    </dt>
                    <dd className="mt-1 font-semibold text-ink">
                      {latestApplication.shopName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Submitted
                    </dt>
                    <dd className="mt-1 font-semibold text-ink">
                      {formatDate(latestApplication.createdAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Phone
                    </dt>
                    <dd className="mt-1 font-semibold text-ink">
                      {latestApplication.phone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Address
                    </dt>
                    <dd className="mt-1 font-semibold text-ink">
                      {latestApplication.address}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            )}
          </Card>
        ) : (
          <>
            {status === "REJECTED" && (
              <Alert className="border-slate-300 bg-slate-50 text-ink">
                <XCircle className="text-slate-500" aria-hidden="true" />
                <AlertTitle>Your last application was rejected</AlertTitle>
                <AlertDescription className="text-ink/75">
                  You are still a buyer. You can update your details and apply
                  again below.
                </AlertDescription>
              </Alert>
            )}

            <Card className="rounded-2xl ring-slate-200/80">
              <CardHeader className="px-6 pt-2 sm:px-8">
                <CardTitle className="text-lg font-bold tracking-[-0.02em] text-ink">
                  Seller application
                </CardTitle>
                <CardDescription>
                  Share a few details about your shop. An admin reviews every
                  application before seller tools unlock.
                </CardDescription>
              </CardHeader>
              <CardContent className="px-6 pb-8 sm:px-8">
                <SellerApplicationForm onSubmitted={handleSubmitted} />
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default BecomeSellerPage;
