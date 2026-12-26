/** Role filters the admin users page and backend support. */
export const ADMIN_USER_ROLES = ["BUY", "SELL", "ADMIN"] as const;

export type AdminUserRole = (typeof ADMIN_USER_ROLES)[number];

export const ADMIN_USER_ROLE_LABELS: Record<AdminUserRole, string> = {
  BUY: "Buyer",
  SELL: "Seller",
  ADMIN: "Admin",
};

export function normalizeUserRole(value: unknown): AdminUserRole {
  const role = typeof value === "string" ? value.trim().toUpperCase() : "";

  if (role === "ADMIN") return "ADMIN";
  if (role === "SELL" || role === "SELLER") return "SELL";

  return "BUY";
}

export const SELLER_STATUS_LABELS: Record<string, string> = {
  NOT_APPLIED: "Not applied",
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export function getSellerStatusLabel(value?: string | null): string {
  if (typeof value !== "string" || !value.trim()) return "Not applied";

  const key = value.trim().toUpperCase();

  return SELLER_STATUS_LABELS[key] ?? value.trim();
}

/** Shape returned by the backend users API (`GET /api/v1/users`). */
export type ApiUser = {
  _id?: string;
  name?: string;
  email?: string;
  image?: string;
  phone?: string;
  address?: string;
  bio?: string;
  role?: string;
  sellerStatus?: string;
  createdAt?: string;
  updatedAt?: string;
};

/** A user row normalized for the admin users UI. */
export type AdminUser = {
  id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  address?: string;
  bio?: string;
  role: AdminUserRole;
  rawRole?: string;
  sellerStatus?: string;
  /** ISO timestamp. */
  createdAt?: string;
  /** ISO timestamp. */
  updatedAt?: string;
};

export type UsersMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  sort?: string;
  order?: string;
  search?: string;
  role?: string;
};
