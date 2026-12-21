export type UserRole = "BUY" | "SELL" | "ADMIN";

export function getUserRole(role?: string | null): UserRole {
  const normalized = typeof role === "string" ? role.toUpperCase() : "";

  if (normalized === "ADMIN") return "ADMIN";
  if (normalized === "SELL") return "SELL";
  return "BUY";
}

export function getRoleLabel(role?: string | null): string {
  switch (getUserRole(role)) {
    case "ADMIN":
      return "Admin";
    case "SELL":
      return "Seller";
    default:
      return "Buyer";
  }
}

export function getDashboardPath(role?: string | null): string {
  switch (getUserRole(role)) {
    case "ADMIN":
      return "/dashboard/admin";
    case "SELL":
      return "/dashboard/seller";
    default:
      return "/dashboard/buyer";
  }
}
