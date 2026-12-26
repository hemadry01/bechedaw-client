import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { RecentOrder } from "@/features/dashboard/buyer/data";

function RecentActivity({ orders }: { orders: RecentOrder[] }) {
  return (
    <Card className="rounded-[18px] py-5 ring-hairline">
      <CardHeader className="px-7 pb-2">
        <CardTitle className="text-lg font-bold text-workspace">
          Recent activity
        </CardTitle>
      </CardHeader>
      <CardContent className="px-7">
        <Table>
          <TableHeader className="sr-only">
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Item</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow className="border-hairline hover:bg-transparent">
                <TableCell
                  colSpan={3}
                  className="py-6 text-center text-xs text-subtle"
                >
                  No recent orders yet.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => (
                <TableRow
                  key={order.id}
                  className="border-hairline hover:bg-transparent"
                >
                  <TableCell className="py-4 pl-0 text-xs font-bold text-workspace">
                    {order.id}
                  </TableCell>
                  <TableCell className="py-4 text-xs text-subtle">
                    {order.item}
                  </TableCell>
                  <TableCell className="py-4 pr-0 text-right text-xs font-semibold text-teal">
                    {order.status}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export { RecentActivity };
