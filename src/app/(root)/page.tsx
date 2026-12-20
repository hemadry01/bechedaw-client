import Banner from "@/components/Banner";
import { PopularCategoriesSection } from "@/features/category/components/PopularCategoriesSection";
import { FeaturedListings } from "@/features/listing/components/FeaturedListings";

export default function Home() {
  return (
    <div>
      <Banner/>
      <PopularCategoriesSection/>
      <FeaturedListings/>
    </div>
  );
}
