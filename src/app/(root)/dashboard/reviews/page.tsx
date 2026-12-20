import { BuyerWorkspace } from "@/features/dashboard/buyer/components/BuyerWorkspace";
import { MyReviews } from "@/features/review/components/MyReviews";

const BuyerReviewsPage = () => {
  return (
    <BuyerWorkspace>
      <div className="flex flex-col gap-6">
        <header>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            My reviews
          </h1>
          <p className="mt-1.5 text-sm text-subtle">
            Ratings and feedback you shared on past orders.
          </p>
        </header>

        <MyReviews />
      </div>
    </BuyerWorkspace>
  );
};

export default BuyerReviewsPage;
