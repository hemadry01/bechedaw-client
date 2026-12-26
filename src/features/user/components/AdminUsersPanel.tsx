"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  Users,
} from "lucide-react";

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
import { fetchUsers } from "../client";
import {
  ADMIN_USER_ROLES,
  ADMIN_USER_ROLE_LABELS,
  getSellerStatusLabel,
  type AdminUser,
  type AdminUserRole,
  type UsersMeta,
} from "../types";

const HEAD_CLASS =
  "text-[11px] font-bold tracking-[0.08em] text-subtle uppercase";

const DATE_FORMAT = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
const DATE_TIME_FORMAT = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
});

const ROLE_STYLES: Record<AdminUserRole, string> = {
  BUY: "bg-slate-100 text-slate-600",
  SELL: "bg-teal-soft text-teal",
  ADMIN: "bg-amber-100 text-amber-700",
};

const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "name:asc", label: "Name A–Z" },
  { value: "name:desc", label: "Name Z–A" },
] as const;

const PAGE_SIZES = [10, 20, 50] as const;

const INITIAL_META: UsersMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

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

function initials(name: string): string {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return letters || "?";
}

function RoleBadge({ role }: { role: AdminUserRole }) {
  return (
    <Badge
      className={cn(
        "h-6 rounded-full px-2.5 text-[11px] font-semibold",
        ROLE_STYLES[role]
      )}
    >
      {ADMIN_USER_ROLE_LABELS[role]}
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
 * Admin user directory: paginated list of registered users from the backend
 * user API with server-side search, role filtering, sorting and details.
 */
function AdminUsersPanel() {
  const [users, setUsers] = React.useState<AdminUser[]>([]);
  const [meta, setMeta] = React.useState<UsersMeta>(INITIAL_META);
  const [loadedQueryKey, setLoadedQueryKey] = React.useState<string | null>(
    null
  );
  const [error, setError] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("ALL");
  const [sortValue, setSortValue] = React.useState("createdAt:desc");
  const [pageSize, setPageSize] = React.useState(10);
  const [page, setPage] = React.useState(1);
  const [reloadKey, setReloadKey] = React.useState(0);
  const [viewing, setViewing] = React.useState<AdminUser | null>(null);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [search]);

  const [sortField, sortOrder] = sortValue.split(":") as [
    string,
    "asc" | "desc",
  ];

  const queryKey = [
    page,
    pageSize,
    sortField,
    sortOrder,
    debouncedSearch,
    roleFilter,
    reloadKey,
  ].join("|");
  const isLoading = loadedQueryKey !== queryKey;

  React.useEffect(() => {
    let active = true;
    const currentKey = queryKey;

    fetchUsers({
      page,
      limit: pageSize,
      sort: sortField,
      order: sortOrder,
      search: debouncedSearch,
      role: roleFilter,
    }).then((result) => {
      if (!active) return;

      setUsers(result.users);
      setMeta(result.meta);
      setError(result.error ?? null);
      setLoadedQueryKey(currentKey);

      if (
        !result.error &&
        result.meta.totalPages > 0 &&
        page > result.meta.totalPages
      ) {
        setPage(result.meta.totalPages);
      }
    });

    return () => {
      active = false;
    };
  }, [
    queryKey,
    page,
    pageSize,
    sortField,
    sortOrder,
    debouncedSearch,
    roleFilter,
  ]);

  const adminsOnPage = users.filter((user) => user.role === "ADMIN").length;
  const sellersOnPage = users.filter((user) => user.role === "SELL").length;
  const hasFilters = Boolean(debouncedSearch) || roleFilter !== "ALL";
  const rangeStart =
    meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const rangeEnd = Math.min(meta.page * meta.limit, meta.total);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            Users
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-subtle">
            Browse every registered account on Bechedaw.com, search by name,
            email or phone, and filter by role.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setReloadKey((key) => key + 1)}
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
          {meta.total} total users
        </Badge>
        <Badge className="h-7 rounded-full bg-slate-100 px-3 text-xs font-semibold text-slate-600">
          {adminsOnPage} admin{adminsOnPage === 1 ? "" : "s"} on page
        </Badge>
        <Badge className="h-7 rounded-full bg-slate-100 px-3 text-xs font-semibold text-slate-600">
          {sellersOnPage} seller{sellersOnPage === 1 ? "" : "s"} on page
        </Badge>
        <Badge className="h-7 rounded-full bg-amber-100 px-3 text-xs font-semibold text-amber-700">
          Page {meta.total === 0 ? 0 : meta.page} of {meta.totalPages}
        </Badge>
      </div>

      <Card className="rounded-[18px] py-5 ring-hairline">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-7 pb-3">
          <h2 className="text-lg font-bold text-workspace">All users</h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email or phone…"
              aria-label="Search users"
              className="h-9 sm:w-64"
            />
            <NativeSelect
              value={roleFilter}
              onChange={(event) => {
                setRoleFilter(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by role"
              className="sm:w-36"
            >
              <NativeSelectOption value="ALL">All roles</NativeSelectOption>
              {ADMIN_USER_ROLES.map((role) => (
                <NativeSelectOption key={role} value={role}>
                  {ADMIN_USER_ROLE_LABELS[role]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <NativeSelect
              value={sortValue}
              onChange={(event) => {
                setSortValue(event.target.value);
                setPage(1);
              }}
              aria-label="Sort users"
              className="sm:w-40"
            >
              {SORT_OPTIONS.map((option) => (
                <NativeSelectOption key={option.value} value={option.value}>
                  {option.label}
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
              <AlertTitle>Could not load users</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : users.length === 0 ? (
            <Empty className="border border-dashed border-hairline">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-teal-soft text-teal">
                  <Users aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>
                  {hasFilters ? "No matching users" : "No users yet"}
                </EmptyTitle>
                <EmptyDescription>
                  {hasFilters
                    ? "Try a different search term, role filter or sort order."
                    : "Registered accounts will appear here."}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-hairline hover:bg-transparent">
                  <TableHead className={`${HEAD_CLASS} pl-0`}>User</TableHead>
                  <TableHead className={HEAD_CLASS}>Role</TableHead>
                  <TableHead className={`${HEAD_CLASS} hidden md:table-cell`}>
                    Seller status
                  </TableHead>
                  <TableHead className={`${HEAD_CLASS} hidden lg:table-cell`}>
                    Phone
                  </TableHead>
                  <TableHead className={`${HEAD_CLASS} hidden sm:table-cell`}>
                    Joined
                  </TableHead>
                  <TableHead className={`${HEAD_CLASS} pr-0 text-right`}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow
                    key={user.id}
                    className="border-hairline hover:bg-transparent"
                  >
                    <TableCell className="py-4 pl-0 whitespace-normal">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-soft text-xs font-bold text-teal">
                          {initials(user.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-workspace">
                            {user.name}
                          </p>
                          <p className="max-w-[220px] truncate text-[11px] text-subtle">
                            {user.email || "No email"}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <RoleBadge role={user.role} />
                    </TableCell>
                    <TableCell className="hidden py-4 md:table-cell">
                      <span className="text-xs text-subtle">
                        {getSellerStatusLabel(user.sellerStatus)}
                      </span>
                    </TableCell>
                    <TableCell className="hidden py-4 lg:table-cell">
                      <span className="text-xs text-subtle">
                        {user.phone || "—"}
                      </span>
                    </TableCell>
                    <TableCell className="hidden py-4 sm:table-cell">
                      <span className="text-xs whitespace-nowrap text-subtle">
                        {formatDate(user.createdAt)}
                      </span>
                    </TableCell>
                    <TableCell className="py-4 pr-0 text-right">
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        onClick={() => setViewing(user)}
                        aria-label={`View ${user.name}`}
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

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[11px] text-subtle">
                {meta.total === 0
                  ? "0 users"
                  : `Showing ${rangeStart}–${rangeEnd} of ${meta.total}`}
              </span>
              <NativeSelect
                value={String(pageSize)}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPage(1);
                }}
                aria-label="Rows per page"
                className="h-8 w-28 text-xs"
              >
                {PAGE_SIZES.map((size) => (
                  <NativeSelectOption key={size} value={String(size)}>
                    {size} / page
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={isLoading || meta.page <= 1 || meta.total === 0}
                className="h-8 gap-1 rounded-lg border-hairline px-3 text-xs font-semibold text-workspace hover:bg-teal-soft"
              >
                <ChevronLeft className="size-3.5" aria-hidden="true" />
                Previous
              </Button>
              <span className="text-[11px] font-semibold text-subtle">
                {meta.total === 0 ? 0 : meta.page} / {meta.totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPage((current) => current + 1)}
                disabled={
                  isLoading ||
                  !meta.hasNextPage ||
                  meta.page >= meta.totalPages
                }
                className="h-8 gap-1 rounded-lg border-hairline px-3 text-xs font-semibold text-workspace hover:bg-teal-soft"
              >
                Next
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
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
            <DialogTitle>{viewing?.name ?? "User"}</DialogTitle>
            <DialogDescription>
              {viewing ? `Joined ${formatDateTime(viewing.createdAt)}` : undefined}
            </DialogDescription>
          </DialogHeader>
          {viewing ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <RoleBadge role={viewing.role} />
                <Badge className="h-6 rounded-full bg-slate-100 px-2.5 text-[11px] font-semibold text-slate-600">
                  Seller status: {getSellerStatusLabel(viewing.sellerStatus)}
                </Badge>
              </div>

              <dl className="grid grid-cols-1 gap-4 rounded-xl bg-canvas p-4 sm:grid-cols-2">
                <Detail label="User ID">
                  <span className="font-mono text-[10px]">{viewing.id}</span>
                </Detail>
                <Detail label="Email">{viewing.email || "—"}</Detail>
                <Detail label="Phone">{viewing.phone || "—"}</Detail>
                <Detail label="Address">{viewing.address || "—"}</Detail>
                <Detail label="Role">
                  {ADMIN_USER_ROLE_LABELS[viewing.role]}
                  {viewing.rawRole ? (
                    <span className="block text-[10px] text-subtle">
                      Stored role: {viewing.rawRole}
                    </span>
                  ) : null}
                </Detail>
                <Detail label="Seller status">
                  {getSellerStatusLabel(viewing.sellerStatus)}
                </Detail>
                <Detail label="Joined">
                  {formatDateTime(viewing.createdAt)}
                </Detail>
                <Detail label="Updated">
                  {formatDateTime(viewing.updatedAt)}
                </Detail>
                {viewing.bio ? (
                  <Detail label="Bio">{viewing.bio}</Detail>
                ) : null}
              </dl>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export { AdminUsersPanel };
