import Banner from "@/components/Banner";
import { FeaturedListings } from "@/features/listing/components/FeaturedListings";
import CategoriesPage from "./categories/page";

export default function Home() {
  return (
    <div>
      <Banner/>
      <CategoriesPage/>
      <FeaturedListings/>
    </div>
  );
}
