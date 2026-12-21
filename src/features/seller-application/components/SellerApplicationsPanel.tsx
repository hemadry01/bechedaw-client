"use client";

import * as React from "react";
import { Check, RefreshCw, Store, X } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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
import {
  decideSellerApplication,
  fetchSellerApplications,
} from "../client";
import type {
  SellerApplication,
  SellerApplicationStatus,
} from "../types";

const STATUS_STYLES: Record<SellerApplicationStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-teal-soft text-teal",
  rejected: "bg-destructive/10 text-destructive",
};

const STATUS_LABELS: Record<SellerApplicationStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

function StatusBadge({ status }: { status: SellerApplicationStatus }) {
  return (
    <Badge
      className={`h-6 rounded-full px-2.5 text-[11px] font-semibold ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </Badge>
  );
}

/**
 * Admin review queue for seller applications. Approving promotes the
 * applicant to the seller role; rejecting keeps them as a buyer.
 */
function SellerApplicationsPanel() {
  const [applications, setApplications] = React.useState<SellerApplication[]>(
    []
  );
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    const result = await fetchSellerApplications();
    setApplications(result.applications);
    setError(result.error ?? null);
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    let active = true;

    fetchSellerApplications().then((result) => {
      if (!active) return;
      setApplications(result.applications);
      setError(result.error ?? null);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  async function handleDecision(
    id: string,
    status: Extract<SellerApplicationStatus, "approved" | "rejected">
  ) {
    setBusyId(id);
    setActionError(null);

    const result = await decideSellerApplication(id, status);

    setBusyId(null);

    if (result.error) {
      setActionError(result.error);
      return;
    }

    await load();
  }

  const pendingCount = applications.filter(
    (application) => application.status === "pending"
  ).length;
  const approvedCount = applications.filter(
    (application) => application.status === "approved"
  ).length;
  const rejectedCount = applications.filter(
    (application) => application.status === "rejected"
  ).length;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            Seller applications
          </h1>
          <p className="mt-1.5 text-sm text-subtle">
            Review shop details and decide who can start selling. Applicants
            stay buyers until you approve them.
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
        <Badge className="h-7 rounded-full bg-amber-100 px-3 text-xs font-semibold text-amber-700">
          {pendingCount} pending
        </Badge>
        <Badge className="h-7 rounded-full bg-teal-soft px-3 text-xs font-semibold text-teal">
          {approvedCount} approved
        </Badge>
        <Badge className="h-7 rounded-full bg-destructive/10 px-3 text-xs font-semibold text-destructive">
          {rejectedCount} rejected
        </Badge>
      </div>

      {actionError && (
        <Alert
          variant="destructive"
          className="border-destructive/30 bg-destructive/5"
        >
          <AlertTitle>Could not update the application</AlertTitle>
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      )}

      <Card className="rounded-[18px] py-5 ring-hairline">
        <CardHeader className="px-7 pb-3">
          <h2 className="text-lg font-bold text-workspace">
            Applications
          </h2>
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
              <AlertTitle>Could not load applications</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : applications.length === 0 ? (
            <Empty className="border border-dashed border-hairline">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-teal-soft text-teal">
                  <Store aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No seller applications yet</EmptyTitle>
                <EmptyDescription>
                  Applications submitted from sign-up or the buyer dashboard
                  will appear here.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-hairline hover:bg-transparent">
                  <TableHead className="pl-0 text-[11px] font-bold tracking-[0.08em] text-subtle uppercase">
                    Applicant
                  </TableHead>
                  <TableHead className="text-[11px] font-bold tracking-[0.08em] text-subtle uppercase">
                    Shop
                  </TableHead>
                  <TableHead className="text-[11px] font-bold tracking-[0.08em] text-subtle uppercase">
                    Contact
                  </TableHead>
                  <TableHead className="text-[11px] font-bold tracking-[0.08em] text-subtle uppercase">
                    Status
                  </TableHead>
                  <TableHead className="text-[11px] font-bold tracking-[0.08em] text-subtle uppercase">
                    Applied
                  </TableHead>
                  <TableHead className="pr-0 text-right text-[11px] font-bold tracking-[0.08em] text-subtle uppercase">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((application) => {
                  const isBusy = busyId === application._id;
                  const isPending = application.status === "pending";

                  return (
                    <TableRow
                      key={application._id}
                      className="border-hairline align-top hover:bg-transparent"
                    >
                      <TableCell className="max-w-[200px] py-4 pl-0 whitespace-normal">
                        <p className="truncate text-xs font-bold text-workspace">
                          {application.user?.name ?? "Unknown user"}
                        </p>
                        <p className="truncate text-xs text-subtle">
                          {application.user?.email ?? application.userId}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-[260px] py-4 whitespace-normal">
                        <p className="text-xs font-semibold text-workspace">
                          {application.shopName}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-subtle">
                          {application.description}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-[200px] py-4 whitespace-normal">
                        <p className="text-xs font-semibold text-workspace">
                          {application.phone}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-subtle">
                          {application.address}
                        </p>
                      </TableCell>
                      <TableCell className="py-4">
                        <StatusBadge status={application.status} />
                      </TableCell>
                      <TableCell className="py-4 text-xs text-subtle">
                        {formatDate(application.createdAt)}
                      </TableCell>
                      <TableCell className="py-4 pr-0 text-right">
                        {isPending ? (
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              disabled={isBusy}
                              onClick={() =>
                                void handleDecision(
                                  application._id,
                                  "approved"
                                )
                              }
                              className="h-8 gap-1.5 rounded-lg bg-teal px-3 text-xs font-semibold text-white hover:bg-teal/90"
                            >
                              {isBusy ? (
                                <Spinner className="size-3.5" />
                              ) : (
                                <Check
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              )}
                              Approve
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() =>
                                void handleDecision(
                                  application._id,
                                  "rejected"
                                )
                              }
                              className="h-8 gap-1.5 rounded-lg border-destructive/30 px-3 text-xs font-semibold text-destructive hover:bg-destructive/10"
                            >
                              <X className="size-3.5" aria-hidden="true" />
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-subtle">Reviewed</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export { SellerApplicationsPanel };
