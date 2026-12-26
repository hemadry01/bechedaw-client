export type BuyerWorkspaceNavItem = {
  label: string;
  href: string;
};

/** Sidebar navigation of the buyer workspace (mirrors the dashboard design). */
export const buyerWorkspaceNav: BuyerWorkspaceNavItem[] = [
  { label: "Overview", href: "/dashboard/buyer" },
  { label: "My orders", href: "/dashboard/orders" },
  { label: "Wishlist", href: "/dashboard/wishlist" },
  { label: "My reviews", href: "/dashboard/reviews" },
  { label: "Become a seller", href: "/dashboard/become-seller" },
  { label: "Profile", href: "/dashboard/settings" },
];

export type BuyerStat = {
  label: string;
  value: string;
  delta: string;
};

export type SpendingPeriod = {
  label: string;
  months: string[];
};

export type SpendingPoint = {
  month: string;
  spent: number;
};

export type QuickAction = {
  label: string;
  href: string;
};

export const quickActions: QuickAction[] = [
  { label: "Become a seller", href: "/dashboard/become-seller" },
  { label: "View recent orders", href: "/dashboard/orders" },
  { label: "Manage profile", href: "/dashboard/settings" },
];

export type RecentOrder = {
  id: string;
  item: string;
  status: "Processing" | "Completed" | "Shipped" | "Cancelled";
};

export type BuyerDashboardData = {
  stats: BuyerStat[];
  spending: SpendingPoint[];
  spendingPeriods: SpendingPeriod[];
  recentOrders: RecentOrder[];
};

/** Builds the spending dropdown periods from the monthly chart points. */
export function buildSpendingPeriods(
  points: SpendingPoint[]
): SpendingPeriod[] {
  const months = points.map((point) => point.month);

  return [
    { label: "Last 6 months", months },
    { label: "Last 3 months", months: months.slice(-3) },
    { label: "This year", months },
  ];
}
