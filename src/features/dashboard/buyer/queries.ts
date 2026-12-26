import { ObjectId } from "mongodb";

import { db } from "@/lib/auth";
import {
  buildSpendingPeriods,
  type BuyerDashboardData,
  type BuyerStat,
  type RecentOrder,
  type SpendingPoint,
} from "./data";

const MONTH_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
});
const SPENDING_MONTHS = 6;
const RECENT_ORDER_LIMIT = 3;

type OrderSummaryRow = {
  orders: number;
  spent: number;
};

type CountRow = {
  total: number;
};

type MonthlyCountRow = {
  _id: { year: number; month: number };
  count: number;
};

type MonthlySpendingRow = {
  _id: { year: number; month: number };
  spent: number;
};

type RecentOrderRow = {
  _id: unknown;
  item?: string | null;
  status?: string | null;
};

function monthKey(year: number, month: number): string {
  return `${year}-${month}`;
}

function buildMonthBuckets(now = new Date(), count = SPENDING_MONTHS) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - (count - 1 - index),
      1
    );

    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      label: MONTH_FORMATTER.format(date),
    };
  });
}

function formatCurrency(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;

  if (safeValue >= 100_000) {
    return `৳ ${(safeValue / 100_000).toFixed(1).replace(/\.0$/, "")}L`;
  }

  if (safeValue >= 1_000) {
    return `৳ ${(safeValue / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  }

  return `৳ ${safeValue}`;
}

function formatCount(value: number): string {
  return String(Math.max(0, Math.trunc(value))).padStart(2, "0");
}

function formatDelta(current: number, previous: number): string {
  if (previous === 0) {
    return current === 0 ? "0%" : `+${current}`;
  }

  const percent = Math.round(((current - previous) / previous) * 100);

  return `${percent >= 0 ? "+" : ""}${percent}%`;
}

function mapRecentStatus(status?: string | null): RecentOrder["status"] {
  switch (status) {
    case "delivered":
      return "Completed";
    case "shipped":
      return "Shipped";
    case "cancelled":
      return "Cancelled";
    default:
      return "Processing";
  }
}

async function getRecentMonthCounts(
  collectionName: "orders" | "wishlists" | "review",
  match: Record<string, unknown>,
  now: Date
): Promise<{ current: number; previous: number }> {
  const previousMonthStart = new Date(
    now.getFullYear(),
    now.getMonth() - 1,
    1
  );

  const rows = await db
    .collection(collectionName)
    .aggregate<MonthlyCountRow>([
      { $match: { ...match, createdAt: { $gte: previousMonthStart } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": -1, "_id.month": -1 } },
      { $limit: 2 },
    ])
    .toArray();

  const counts = new Map(
    rows.map((row) => [
      monthKey(row._id.year, row._id.month),
      row.count,
    ])
  );
  const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  return {
    current: counts.get(monthKey(now.getFullYear(), now.getMonth() + 1)) ?? 0,
    previous:
      counts.get(
        monthKey(previousMonth.getFullYear(), previousMonth.getMonth() + 1)
      ) ?? 0,
  };
}

/** Empty state used while signed out or if the dashboard query fails. */
export function emptyBuyerDashboardData(): BuyerDashboardData {
  const spending: SpendingPoint[] = buildMonthBuckets().map((bucket) => ({
    month: bucket.label,
    spent: 0,
  }));

  return {
    stats: [
      { label: "Total orders", value: "00", delta: "0%" },
      { label: "Total spent", value: "৳ 0", delta: "0%" },
      { label: "Wishlist items", value: "0", delta: "0%" },
      { label: "Reviews", value: "00", delta: "0%" },
    ],
    spending,
    spendingPeriods: buildSpendingPeriods(spending),
    recentOrders: [],
  };
}

/**
 * Loads the signed-in buyer's dashboard data from MongoDB.
 * Uses aggregation pipelines with `$match`, `$sort` and `$limit` for the
 * per-buyer summaries, recent activity and monthly spending feed.
 */
export async function getBuyerDashboardData(
  userId: string
): Promise<BuyerDashboardData> {
  if (!ObjectId.isValid(userId)) {
    return emptyBuyerDashboardData();
  }

  const buyerId = new ObjectId(userId);
  const now = new Date();
  const monthBuckets = buildMonthBuckets(now);
  const spendingStart = new Date(
    now.getFullYear(),
    now.getMonth() - (SPENDING_MONTHS - 1),
    1
  );

  try {
    const [
      orderSummaryRows,
      wishlistCountRows,
      reviewCountRows,
      orderMonthCounts,
      wishlistMonthCounts,
      reviewMonthCounts,
      spendingRows,
      recentOrderRows,
    ] = await Promise.all([
      db
        .collection("orders")
        .aggregate<OrderSummaryRow>([
          { $match: { buyerId } },
          {
            $group: {
              _id: null,
              orders: { $sum: 1 },
              spent: {
                $sum: {
                  $cond: [
                    { $eq: ["$paymentStatus", "paid"] },
                    "$totalPrice",
                    0,
                  ],
                },
              },
            },
          },
        ])
        .toArray(),
      db
        .collection("wishlists")
        .aggregate<CountRow>([
          { $match: { userId: buyerId } },
          { $count: "total" },
        ])
        .toArray(),
      db
        .collection("review")
        .aggregate<CountRow>([
          { $match: { reviewerId: buyerId } },
          { $count: "total" },
        ])
        .toArray(),
      getRecentMonthCounts("orders", { buyerId }, now),
      getRecentMonthCounts("wishlists", { userId: buyerId }, now),
      getRecentMonthCounts("review", { reviewerId: buyerId }, now),
      db
        .collection("orders")
        .aggregate<MonthlySpendingRow>([
          {
            $match: {
              buyerId,
              paymentStatus: "paid",
              createdAt: { $gte: spendingStart },
            },
          },
          {
            $group: {
              _id: {
                year: { $year: "$createdAt" },
                month: { $month: "$createdAt" },
              },
              spent: { $sum: "$totalPrice" },
            },
          },
          { $sort: { "_id.year": 1, "_id.month": 1 } },
          { $limit: SPENDING_MONTHS },
        ])
        .toArray(),
      db
        .collection("orders")
        .aggregate<RecentOrderRow>([
          { $match: { buyerId } },
          { $sort: { createdAt: -1 } },
          { $limit: RECENT_ORDER_LIMIT },
          {
            $lookup: {
              from: "listings",
              localField: "listingId",
              foreignField: "_id",
              as: "listing",
            },
          },
          {
            $unwind: {
              path: "$listing",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $project: {
              status: 1,
              item: { $ifNull: ["$listing.title", "Listing unavailable"] },
            },
          },
        ])
        .toArray(),
    ]);

    const orderSummary = orderSummaryRows[0];
    const totalOrders = orderSummary?.orders ?? 0;
    const totalSpent = orderSummary?.spent ?? 0;
    const wishlistCount = wishlistCountRows[0]?.total ?? 0;
    const reviewCount = reviewCountRows[0]?.total ?? 0;

    const spendingByMonth = new Map(
      spendingRows.map((row) => [
        monthKey(row._id.year, row._id.month),
        row.spent,
      ])
    );
    const spending: SpendingPoint[] = monthBuckets.map((bucket) => ({
      month: bucket.label,
      spent: spendingByMonth.get(monthKey(bucket.year, bucket.month)) ?? 0,
    }));
    const currentSpending = spending.at(-1)?.spent ?? 0;
    const previousSpending = spending.at(-2)?.spent ?? 0;

    const stats: BuyerStat[] = [
      {
        label: "Total orders",
        value: formatCount(totalOrders),
        delta: formatDelta(
          orderMonthCounts.current,
          orderMonthCounts.previous
        ),
      },
      {
        label: "Total spent",
        value: formatCurrency(totalSpent),
        delta: formatDelta(currentSpending, previousSpending),
      },
      {
        label: "Wishlist items",
        value: String(wishlistCount),
        delta: formatDelta(
          wishlistMonthCounts.current,
          wishlistMonthCounts.previous
        ),
      },
      {
        label: "Reviews",
        value: formatCount(reviewCount),
        delta: formatDelta(
          reviewMonthCounts.current,
          reviewMonthCounts.previous
        ),
      },
    ];

    const recentOrders: RecentOrder[] = recentOrderRows.map((order) => ({
      id: `Order #${String(order._id).slice(-8).toUpperCase()}`,
      item: order.item?.trim() || "Listing unavailable",
      status: mapRecentStatus(order.status),
    }));

    return {
      stats,
      spending,
      spendingPeriods: buildSpendingPeriods(spending),
      recentOrders,
    };
  } catch {
    return emptyBuyerDashboardData();
  }
}
