export type UserRole = "BUY" | "SELL";

export function getUserRole(role?: string | null): UserRole {
  return typeof role === "string" && role.toUpperCase() === "SELL"
    ? "SELL"
    : "BUY";
}

export function getRoleLabel(role?: string | null): string {
  return getUserRole(role) === "SELL" ? "Seller" : "Buyer";
}

export function getDashboardPath(role?: string | null): string {
  return getUserRole(role) === "SELL"
    ? "/dashboard/seller"
    : "/dashboard/buyer";
}
