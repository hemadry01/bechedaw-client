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

export const buyerStats: BuyerStat[] = [
  { label: "Total orders", value: "08", delta: "+12%" },
  { label: "Total spent", value: "৳ 18.4k", delta: "+12%" },
  { label: "Wishlist items", value: "12", delta: "+12%" },
  { label: "Reviews", value: "05", delta: "+12%" },
];

export type SpendingPeriod = {
  label: string;
  months: string[];
};

export const spendingPeriods: SpendingPeriod[] = [
  { label: "Last 6 months", months: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] },
  { label: "Last 3 months", months: ["Oct", "Nov", "Dec"] },
  { label: "This year", months: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] },
];

export type SpendingPoint = {
  month: string;
  spent: number;
};

/** Monthly spending in Taka (৳). */
export const spendingData: SpendingPoint[] = [
  { month: "Jul", spent: 4200 },
  { month: "Aug", spent: 6200 },
  { month: "Sep", spent: 5300 },
  { month: "Oct", spent: 8200 },
  { month: "Nov", spent: 7100 },
  { month: "Dec", spent: 9800 },
];

export type QuickAction = {
  label: string;
  href: string;
};

export const quickActions: QuickAction[] = [
  { label: "Create new listing", href: "/dashboard/seller/listings" },
  { label: "View recent orders", href: "/dashboard/orders" },
  { label: "Manage profile", href: "/dashboard/settings" },
];

export type RecentOrder = {
  id: string;
  item: string;
  status: "Processing" | "Completed" | "Shipped";
};

export const recentOrders: RecentOrder[] = [
  { id: "Order #BD-2048", item: "Wireless headphones", status: "Processing" },
  { id: "Order #BD-2047", item: "Vintage camera", status: "Completed" },
  { id: "Order #BD-2046", item: "Reading chair", status: "Shipped" },
];
