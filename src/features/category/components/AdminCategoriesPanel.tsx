"use client";

import * as React from "react";
import { Pencil, Plus, RefreshCw, Tags, Trash2 } from "lucide-react";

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
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  deleteCategory,
  fetchAllCategories,
  setCategoryActive,
} from "../client";
import type { Category } from "../types";
import { CategoryFormDialog } from "./CategoryFormDialog";

const HEAD_CLASS =
  "text-[11px] font-bold tracking-[0.08em] text-subtle uppercase";

/**
 * Admin category manager: lists every category from the Bechedaw API and lets
 * admins create, rename, deactivate or delete them.
 */
function AdminCategoriesPanel() {
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Category | null>(null);
  const [deleting, setDeleting] = React.useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const load = React.useCallback(async () => {
    const result = await fetchAllCategories();
    setCategories(result.categories);
    setError(result.error ?? null);
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    let active = true;

    fetchAllCategories().then((result) => {
      if (!active) return;
      setCategories(result.categories);
      setError(result.error ?? null);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  async function handleToggle(category: Category, isActive: boolean) {
    setBusyId(category.id);
    setActionError(null);

    const result = await setCategoryActive(category.id, isActive);

    setBusyId(null);

    if (result.error) {
      setActionError(result.error);
      return;
    }

    await load();
  }

  async function handleDelete() {
    if (!deleting) return;

    setIsDeleting(true);
    setActionError(null);

    const result = await deleteCategory(deleting.id);

    setIsDeleting(false);

    if (result.error) {
      setActionError(result.error);
      setDeleting(null);
      return;
    }

    setDeleting(null);
    await load();
  }

  const activeCount = categories.filter(
    (category) => category.isActive
  ).length;
  const inactiveCount = categories.length - activeCount;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            Categories
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-subtle">
            Create the categories buyers browse, rename them as the catalog
            grows, or deactivate ones you no longer want to show.
          </p>
        </div>
        <div className="flex gap-2">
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
          <Button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="h-[42px] gap-2 rounded-[10px] bg-teal px-4 text-[13px] font-semibold text-white hover:bg-teal/90"
          >
            <Plus className="size-4" aria-hidden="true" />
            New category
          </Button>
        </div>
      </header>

      <div className="flex flex-wrap gap-2.5">
        <Badge className="h-7 rounded-full bg-teal-soft px-3 text-xs font-semibold text-teal">
          {categories.length} total
        </Badge>
        <Badge className="h-7 rounded-full bg-slate-100 px-3 text-xs font-semibold text-slate-600">
          {activeCount} active
        </Badge>
        <Badge className="h-7 rounded-full bg-amber-100 px-3 text-xs font-semibold text-amber-700">
          {inactiveCount} inactive
        </Badge>
      </div>

      {actionError && (
        <Alert
          variant="destructive"
          className="border-destructive/30 bg-destructive/5"
        >
          <AlertTitle>Could not update the category</AlertTitle>
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      )}

      <Card className="rounded-[18px] py-5 ring-hairline">
        <CardHeader className="px-7 pb-3">
          <h2 className="text-lg font-bold text-workspace">All categories</h2>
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
              <AlertTitle>Could not load categories</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : categories.length === 0 ? (
            <Empty className="border border-dashed border-hairline">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-teal-soft text-teal">
                  <Tags aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No categories yet</EmptyTitle>
                <EmptyDescription>
                  Categories you create will appear here and on the public
                  marketplace.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-hairline hover:bg-transparent">
                  <TableHead className={`${HEAD_CLASS} pl-0`}>
                    Category
                  </TableHead>
                  <TableHead className={`${HEAD_CLASS} hidden md:table-cell`}>
                    Description
                  </TableHead>
                  <TableHead className={HEAD_CLASS}>Status</TableHead>
                  <TableHead className={`${HEAD_CLASS} pr-0 text-right`}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((category) => {
                  const isBusy = busyId === category.id;

                  return (
                    <TableRow
                      key={category.id}
                      className="border-hairline hover:bg-transparent"
                    >
                      <TableCell className="max-w-[260px] py-4 pl-0 whitespace-normal">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-soft text-lg text-teal"
                            aria-hidden="true"
                          >
                            {category.icon}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-workspace">
                              {category.name}
                            </p>
                            <p className="truncate text-xs text-subtle">
                              /{category.slug}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden max-w-[360px] py-4 text-xs text-subtle md:table-cell">
                        <p className="line-clamp-2">
                          {category.description || "No description"}
                        </p>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={category.isActive}
                            disabled={isBusy}
                            onCheckedChange={(checked) =>
                              void handleToggle(category, checked)
                            }
                            aria-label={`${
                              category.isActive ? "Deactivate" : "Activate"
                            } ${category.name}`}
                          />
                          <span
                            className={`text-xs font-semibold ${
                              category.isActive ? "text-teal" : "text-subtle"
                            }`}
                          >
                            {isBusy ? (
                              <Spinner className="size-3.5" />
                            ) : category.isActive ? (
                              "Active"
                            ) : (
                              "Inactive"
                            )}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 pr-0 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => {
                              setEditing(category);
                              setFormOpen(true);
                            }}
                            aria-label={`Edit ${category.name}`}
                            className="border-hairline text-workspace hover:bg-teal-soft"
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => setDeleting(category)}
                            aria-label={`Delete ${category.name}`}
                            className="border-destructive/30 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        category={editing}
        onSaved={load}
      />

      <AlertDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleting(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete category?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting
                ? `"${deleting.name}" will be removed permanently. Listings already using it keep their data, but the category will no longer appear anywhere.`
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
              Delete category
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export { AdminCategoriesPanel };
