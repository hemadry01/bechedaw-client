import Banner from "@/components/Banner";
import { BecomeSellerBanner } from "@/components/BecomeSellerBanner";
import { HowItWorks } from "@/components/HowItWorks";
import { PopularCategoriesSection } from "@/features/category/components/PopularCategoriesSection";
import { FeaturedListings } from "@/features/listing/components/FeaturedListings";

export default function Home() {
  return (
    <div>
      <Banner/>
      <PopularCategoriesSection/>
      <FeaturedListings/>
      <HowItWorks/>
      <BecomeSellerBanner/>
    </div>
  );
}
