import { toAdminUser } from "./mappers";
import type { AdminUser, ApiUser, UsersMeta } from "./types";

type UsersPayload = {
  message?: string;
  data?: ApiUser | ApiUser[];
  meta?: Partial<UsersMeta>;
};

const NETWORK_ERROR = "Unable to reach the user service. Please try again.";

export type FetchUsersParams = {
  page: number;
  limit: number;
  sort: string;
  order: "asc" | "desc";
  search?: string;
  role?: string;
};

function toNumber(value: unknown, fallback: number): number {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : fallback;
}

/** Admin: loads one page of users through the app's users route. */
export async function fetchUsers(params: FetchUsersParams): Promise<{
  users: AdminUser[];
  meta: UsersMeta;
  error?: string;
}> {
  const search = new URLSearchParams();
  search.set("page", String(params.page));
  search.set("limit", String(params.limit));
  search.set("sort", params.sort);
  search.set("order", params.order);

  if (params.search?.trim()) search.set("search", params.search.trim());
  if (params.role && params.role !== "ALL") search.set("role", params.role);

  const fallbackMeta: UsersMeta = {
    page: params.page,
    limit: params.limit,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
    sort: params.sort,
    order: params.order,
  };

  try {
    const response = await fetch(`/api/users?${search.toString()}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const payload = (await response.json().catch(() => null)) as
      | UsersPayload
      | null;

    if (!response.ok) {
      return {
        users: [],
        meta: fallbackMeta,
        error: payload?.message ?? "Users could not be loaded.",
      };
    }

    const items = Array.isArray(payload?.data)
      ? payload.data
      : payload?.data
        ? [payload.data]
        : [];
    const users = items
      .map(toAdminUser)
      .filter((user): user is AdminUser => user !== null);
    const total = toNumber(payload?.meta?.total, users.length);
    const limit = toNumber(payload?.meta?.limit, params.limit);
    const page = toNumber(payload?.meta?.page, params.page);
    const totalPages = toNumber(
      payload?.meta?.totalPages,
      Math.ceil(total / Math.max(limit, 1))
    );

    return {
      users,
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: Boolean(payload?.meta?.hasNextPage ?? page < totalPages),
        hasPrevPage: Boolean(payload?.meta?.hasPrevPage ?? page > 1),
        sort: payload?.meta?.sort ?? params.sort,
        order: payload?.meta?.order ?? params.order,
        search: payload?.meta?.search,
        role: payload?.meta?.role,
      },
    };
  } catch {
    return { users: [], meta: fallbackMeta, error: NETWORK_ERROR };
  }
}
