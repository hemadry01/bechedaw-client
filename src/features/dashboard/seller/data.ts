export type SellerWorkspaceNavItem = {
  label: string;
  href: string;
};

/** Sidebar navigation of the seller workspace (mirrors the dashboard design). */
export const sellerWorkspaceNav: SellerWorkspaceNavItem[] = [
  { label: "Overview", href: "/dashboard/seller" },
  { label: "My listings", href: "/dashboard/listings" },
  { label: "Add listing", href: "/sell" },
  { label: "Sales & orders", href: "/dashboard/orders" },
  { label: "Purchases", href: "/dashboard/purchases" },
  { label: "Profile", href: "/dashboard/settings" },
];

export type SellerStat = {
  label: string;
  value: string;
  delta: string;
};

export const sellerStats: SellerStat[] = [
  { label: "Active listings", value: "24", delta: "+12%" },
  { label: "Total revenue", value: "৳ 42.8k", delta: "+12%" },
  { label: "Pending orders", value: "07", delta: "+12%" },
  { label: "Draft listings", value: "03", delta: "+12%" },
];

export type SalesPeriod = {
  label: string;
  months: string[];
};

export const salesPeriods: SalesPeriod[] = [
  { label: "Last 6 months", months: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] },
  { label: "Last 3 months", months: ["Oct", "Nov", "Dec"] },
  { label: "This year", months: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] },
];

export type SalesPoint = {
  month: string;
  sales: number;
};

/** Monthly sales in Taka (৳). */
export const salesData: SalesPoint[] = [
  { month: "Jul", sales: 9500 },
  { month: "Aug", sales: 14000 },
  { month: "Sep", sales: 11800 },
  { month: "Oct", sales: 18500 },
  { month: "Nov", sales: 16000 },
  { month: "Dec", sales: 22000 },
];

export type QuickAction = {
  label: string;
  href: string;
};

export const quickActions: QuickAction[] = [
  { label: "Create new listing", href: "/sell" },
  { label: "View recent orders", href: "/dashboard/orders" },
  { label: "Manage profile", href: "/dashboard/settings" },
];

export type RecentActivityItem = {
  id: string;
  item: string;
  status: "Processing" | "Completed" | "Shipped";
};

export const recentActivity: RecentActivityItem[] = [
  { id: "Order #BD-2048", item: "Wireless headphones", status: "Processing" },
  { id: "Order #BD-2047", item: "Vintage camera", status: "Completed" },
  { id: "Order #BD-2046", item: "Reading chair", status: "Shipped" },
];
