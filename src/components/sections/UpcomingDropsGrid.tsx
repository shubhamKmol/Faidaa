import { Link } from 'react-router-dom'
import ProductCard from "./ProductCard";

const upcomingDrops = [
  {
    productName: "Vision VR headset",
    price: "2,499.00",
    currency: "$",
    category: "GAMING",
    countdown: "23:59:59",
  },
  {
    productName: "Vision VR headset",
    price: "2,499.00",
    currency: "$",
    category: "GAMING",
    countdown: "23:59:59",
  },
  {
    productName: "Vision VR headset",
    price: "2,499.00",
    currency: "$",
    category: "GAMING",
    countdown: "23:59:59",
  },
  {
    productName: "Vision VR headset",
    price: "2,499.00",
    currency: "$",
    category: "GAMING",
    countdown: "23:59:59",
  },
];

import PageContainer from '@/components/layout/PageContainer'

export default function UpcomingDropsGrid() {
  return (
    <section className="w-full py-10 md:py-12 bg-faidaa-light">
      <PageContainer>
        {/* Section Header */}
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold leading-tight">
            Upcoming Drops
          </h2>
          <p className="mt-1 text-gray-600">
            Set alerts for items you don&apos;t want to miss.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[22px]">
          {upcomingDrops.map((drop, index) => (
            <Link key={index} to={`/product/${index + 1}`}>
              <ProductCard {...drop} />
            </Link>
          ))}
        </div>
      </PageContainer>
    </section>
  );
}
