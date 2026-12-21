export type SellerWorkspaceNavItem = {
  label: string;
  href: string;
};

/** Sidebar navigation of the seller workspace (mirrors the dashboard design). */
export const sellerWorkspaceNav: SellerWorkspaceNavItem[] = [
  { label: "Overview", href: "/dashboard/seller" },
  { label: "My listings", href: "/dashboard/seller/listings" },
  { label: "Add listing", href: "/dashboard/seller/listings/add" },
  { label: "Sales & orders", href: "/dashboard/seller/orders" },
  { label: "Purchases", href: "/dashboard/seller/purchases" },
  { label: "Profile", href: "/dashboard/seller/settings" },
];

export type SalesPeriod = {
  label: string;
  /** Number of months to include, ending with the current month. */
  months: number;
};

export const salesPeriods: SalesPeriod[] = [
  { label: "Last 3 months", months: 3 },
  { label: "Last 6 months", months: 6 },
  { label: "Last 12 months", months: 12 },
];

export type QuickAction = {
  label: string;
  href: string;
};

export const quickActions: QuickAction[] = [
  { label: "Create new listing", href: "/dashboard/seller/listings/add" },
  { label: "View recent orders", href: "/dashboard/seller/orders" },
  { label: "Manage profile", href: "/dashboard/seller/settings" },
];
