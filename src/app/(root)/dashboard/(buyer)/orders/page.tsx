import { Suspense } from "react";

import { Spinner } from "@/components/ui/spinner";
import { MyOrdersPanel } from "@/features/order/components/MyOrdersPanel";

type MyOrdersPageProps = {
  searchParams: Promise<{ payment?: string; added?: string }>;
};

function OrdersFallback() {
  return (
    <div className="flex min-h-60 items-center justify-center rounded-[18px] bg-white ring-1 ring-hairline">
      <Spinner className="size-6 text-teal" />
    </div>
  );
}

/**
 * Reads the query string, which is request-bound data, so it stays inside a
 * Suspense boundary and the page shell can still be prerendered.
 */
async function OrdersContent({ searchParams }: MyOrdersPageProps) {
  const { payment, added } = await searchParams;

  return (
    <MyOrdersPanel paymentResult={payment} addedToPending={added === "pending"} />
  );
}

const MyOrdersPage = ({ searchParams }: MyOrdersPageProps) => {
  return (
    <Suspense fallback={<OrdersFallback />}>
      <OrdersContent searchParams={searchParams} />
    </Suspense>
  );
};

export default MyOrdersPage;
