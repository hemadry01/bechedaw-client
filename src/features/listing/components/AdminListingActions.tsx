"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Star, Trash2 } from "lucide-react";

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
import { Button } from "@/components/ui/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import {
  deleteListing,
  toggleListingFeatured,
  updateListingStatus,
} from "../admin-client";
import type { AdminListingStatus } from "../types";

const STATUSES: AdminListingStatus[] = ["approved", "rejected", "sold"];

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  active: "Active",
  approved: "Approved",
  rejected: "Rejected",
  sold: "Sold",
  draft: "Draft",
};

type BusyAction = "status" | "featured" | "delete" | null;

/**
 * Per-row admin controls for a listing: moderation status, featured flag and
 * permanent deletion.
 */
function AdminListingActions({
  listingId,
  status,
  isFeatured,
}: {
  listingId: string;
  status?: string;
  isFeatured?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<BusyAction>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  const current = (status ?? "pending").toLowerCase();
  const isActionable = STATUSES.includes(current as AdminListingStatus);
  const selectValue = isActionable ? current : "current";

  async function run(action: Exclude<BusyAction, null>, task: () => Promise<{ error?: string }>) {
    setBusy(action);
    setError(null);

    const result = await task();

    setBusy(null);

    if (result.error) {
      setError(result.error);
      return;
    }

    router.refresh();
  }

  async function handleDelete() {
    await run("delete", () => deleteListing(listingId));
    setConfirmDelete(false);
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex items-center justify-end gap-1.5">
        <NativeSelect
          value={selectValue}
          onChange={(event) => {
            const next = event.target.value;

            if (STATUSES.includes(next as AdminListingStatus)) {
              void run("status", () =>
                updateListingStatus(listingId, next as AdminListingStatus)
              );
            }
          }}
          disabled={busy !== null}
          aria-label={`Status for listing ${listingId}`}
          className="h-8 w-[112px] text-[11px]"
        >
          {isActionable ? null : (
            <NativeSelectOption value="current" disabled>
              {STATUS_LABELS[current] ?? current}
            </NativeSelectOption>
          )}
          {STATUSES.map((value) => (
            <NativeSelectOption key={value} value={value}>
              {STATUS_LABELS[value]}
            </NativeSelectOption>
          ))}
        </NativeSelect>

        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          onClick={() =>
            void run("featured", () => toggleListingFeatured(listingId))
          }
          disabled={busy !== null || current !== "approved"}
          aria-label={
            isFeatured
              ? `Remove listing ${listingId} from featured`
              : `Feature listing ${listingId}`
          }
          title={
            current === "approved"
              ? isFeatured
                ? "Remove from featured"
                : "Mark as featured"
              : "Only approved listings can be featured"
          }
          className={cn(
            "border-hairline hover:bg-teal-soft",
            isFeatured
              ? "text-amber-500"
              : "text-workspace disabled:opacity-40"
          )}
        >
          {busy === "featured" ? (
            <Spinner className="size-3.5" />
          ) : (
            <Star
              className={cn("size-3.5", isFeatured && "fill-current")}
              aria-hidden="true"
            />
          )}
        </Button>

        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          onClick={() => setConfirmDelete(true)}
          disabled={busy !== null}
          aria-label={`Delete listing ${listingId}`}
          className="border-destructive/30 text-destructive hover:bg-destructive/10"
        >
          {busy === "delete" ? (
            <Spinner className="size-3.5" />
          ) : (
            <Trash2 className="size-3.5" aria-hidden="true" />
          )}
        </Button>
      </div>

      {busy === "status" ? (
        <span className="flex items-center gap-1 text-[10px] text-subtle">
          <Spinner className="size-3" /> Saving…
        </span>
      ) : null}

      {error ? (
        <p className="max-w-[220px] text-right text-[10px] text-destructive">
          {error}
        </p>
      ) : null}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete listing?</AlertDialogTitle>
            <AlertDialogDescription>
              This listing will be removed permanently from the marketplace.
              Orders and reviews that reference it stay in their own
              collections.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy === "delete"}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={busy === "delete"}
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              className="gap-2 bg-destructive text-white hover:bg-destructive/90"
            >
              {busy === "delete" ? <Spinner className="size-4" /> : null}
              Delete listing
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export { AdminListingActions };
