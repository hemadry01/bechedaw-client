import { Suspense } from "react";

import { Spinner } from "@/components/ui/spinner";
import { MyPurchasesPanel } from "@/features/order/components/MyPurchasesPanel";

type MyPurchasesPageProps = {
  searchParams: Promise<{ added?: string }>;
};

function PurchasesFallback() {
  return (
    <div className="flex min-h-60 items-center justify-center rounded-[18px] bg-white ring-1 ring-hairline">
      <Spinner className="size-6 text-teal" />
    </div>
  );
}

async function MyPurchasesContent({ searchParams }: MyPurchasesPageProps) {
  const { added } = await searchParams;

  return <MyPurchasesPanel addedToPending={added === "pending"} />;
}

const MyPurchasesPage = ({ searchParams }: MyPurchasesPageProps) => {
  return (
    <Suspense fallback={<PurchasesFallback />}>
      <MyPurchasesContent searchParams={searchParams} />
    </Suspense>
  );
};

export default MyPurchasesPage;
