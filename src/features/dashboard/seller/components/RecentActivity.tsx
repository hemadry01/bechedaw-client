import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ORDER_STATUS_LABELS,
  type Order,
  type OrderStatus,
} from "@/features/order/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-sky-100 text-sky-700",
  shipped: "bg-indigo-100 text-indigo-700",
  delivered: "bg-teal-soft text-teal",
  cancelled: "bg-destructive/10 text-destructive",
};

function orderNumber(id: string): string {
  return `#${id.slice(-8).toUpperCase()}`;
}

type RecentActivityProps = {
  orders: Order[];
};

function RecentActivity({ orders }: RecentActivityProps) {
  const recent = orders.slice(0, 5);

  return (
    <Card className="rounded-[18px] py-5 ring-hairline">
      <CardHeader className="px-7 pb-2">
        <CardTitle className="text-lg font-bold text-workspace">
          Recent activity
        </CardTitle>
      </CardHeader>
      <CardContent className="px-7">
        {recent.length === 0 ? (
          <p className="py-8 text-center text-sm text-subtle">
            No recent activity. Orders on your listings will show up here.
          </p>
        ) : (
          <Table>
            <TableHeader className="sr-only">
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Item</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((order) => (
                <TableRow
                  key={order.id}
                  className="border-hairline hover:bg-transparent"
                >
                  <TableCell className="py-4 pl-0 text-xs font-bold text-workspace">
                    {orderNumber(order.id)}
                  </TableCell>
                  <TableCell className="max-w-72 py-4 text-xs text-subtle">
                    <span className="line-clamp-1">
                      {order.listingTitle || "Unknown listing"}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 pr-0 text-right">
                    <Badge
                      className={cn(
                        "h-6 rounded-full px-2.5 text-[11px] font-semibold",
                        STATUS_STYLES[order.status]
                      )}
                    >
                      {ORDER_STATUS_LABELS[order.status]}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export { RecentActivity };
