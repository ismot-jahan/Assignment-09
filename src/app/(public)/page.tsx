import { CustomerReviews } from "@/components/home/CustomerReviews";
import { FeaturedEquipment } from "@/components/home/FeaturedEquipment";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PopularCategories } from "@/components/home/PopularCategories";
import { RecentEquipment } from "@/components/home/RecentEquipment";
import { TrustedOwners } from "@/components/home/TrustedOwners";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedEquipment />
      <PopularCategories />
      <WhyChooseUs />
      <CustomerReviews />
      <HowItWorks />
      <RecentEquipment />
      <TrustedOwners />
    </>
  );
}