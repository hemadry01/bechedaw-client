export type AdminWorkspaceNavItem = {
  label: string;
  href: string;
  /** Nested links rendered under the item, e.g. Listings → Add Listing / Listing. */
  children?: AdminWorkspaceNavItem[];
};

/** Sidebar navigation of the admin workspace (mirrors the dashboard design). */
export const adminWorkspaceNav: AdminWorkspaceNavItem[] = [
  { label: "Overview", href: "/dashboard/admin" },
  { label: "Users", href: "/admin/users" },
  { label: "Seller applications", href: "/admin/sellers" },
  {
    label: "Listings",
    href: "/admin/listings",
    children: [
      { label: "Add Listing", href: "/admin/listings/add" },
      { label: "Listing", href: "/admin/listings" },
    ],
  },
  { label: "Categories", href: "/admin/categories" },
  { label: "Orders", href: "/admin/orders" },
  { label: "Payments", href: "/admin/payments" },
  { label: "Reviews", href: "/admin/reviews" },
];

export type AdminStat = {
  label: string;
  value: string;
  delta: string;
};

export const adminStats: AdminStat[] = [
  { label: "Total users", value: "2,480", delta: "+12%" },
  { label: "Active sellers", value: "186", delta: "+12%" },
  { label: "Listings", value: "1,240", delta: "+12%" },
  { label: "Gross revenue", value: "৳ 8.6L", delta: "+12%" },
];

export type RevenuePeriod = {
  label: string;
  months: string[];
};

export const revenuePeriods: RevenuePeriod[] = [
  {
    label: "Last 6 months",
    months: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  },
  { label: "Last 3 months", months: ["Oct", "Nov", "Dec"] },
  {
    label: "This year",
    months: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  },
];

export type RevenuePoint = {
  month: string;
  revenue: number;
};

/** Platform revenue in Taka (৳); the six months add up to ৳ 8.6L. */
export const revenueData: RevenuePoint[] = [
  { month: "Jul", revenue: 90000 },
  { month: "Aug", revenue: 135000 },
  { month: "Sep", revenue: 112000 },
  { month: "Oct", revenue: 175000 },
  { month: "Nov", revenue: 148000 },
  { month: "Dec", revenue: 200000 },
];

export type AdminQuickAction = {
  label: string;
  href: string;
};

export const adminQuickActions: AdminQuickAction[] = [
  { label: "Create new listing", href: "/admin/listings/add" },
  { label: "View recent orders", href: "/admin/orders" },
  { label: "Manage profile", href: "/dashboard/settings" },
];

export type AdminActivityItem = {
  id: string;
  item: string;
  status: "Processing" | "Completed" | "Shipped";
};

export const adminRecentActivity: AdminActivityItem[] = [
  { id: "Order #BD-2048", item: "Wireless headphones", status: "Processing" },
  { id: "Order #BD-2047", item: "Vintage camera", status: "Completed" },
  { id: "Order #BD-2046", item: "Reading chair", status: "Shipped" },
];
