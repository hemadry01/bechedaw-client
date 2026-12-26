import { Suspense } from "react";

import { Spinner } from "@/components/ui/spinner";
import { MyPurchasesPanel } from "@/features/order/components/MyPurchasesPanel";

type SellerPurchasesPageProps = {
  searchParams: Promise<{ added?: string }>;
};

function PurchasesFallback() {
  return (
    <div className="flex min-h-60 items-center justify-center rounded-[18px] bg-white ring-1 ring-hairline">
      <Spinner className="size-6 text-teal" />
    </div>
  );
}

async function SellerPurchasesContent({
  searchParams,
}: SellerPurchasesPageProps) {
  const { added } = await searchParams;

  return <MyPurchasesPanel addedToPending={added === "pending"} />;
}

const SellerPurchasesPage = ({ searchParams }: SellerPurchasesPageProps) => {
  return (
    <Suspense fallback={<PurchasesFallback />}>
      <SellerPurchasesContent searchParams={searchParams} />
    </Suspense>
  );
};

export default SellerPurchasesPage;
