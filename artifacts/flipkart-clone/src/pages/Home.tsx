import { Link } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { useGetProducts, useGetCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { STATIC_CATEGORIES, STATIC_PRODUCTS } from "@/lib/static-data";
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronRight } from "lucide-react";

export default function Home() {
  const { data: categoryData, isLoading: isCatLoading } = useGetCategories();
  const { data: productData, isLoading: isProdLoading } = useGetProducts({ limit: 12 });

  const categories = categoryData?.length ? categoryData : STATIC_CATEGORIES;
  const products = productData?.products?.length ? productData.products : STATIC_PRODUCTS;

  const [emblaRef] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 4000 })]);

  const banners = [
    `${import.meta.env.BASE_URL}images/hero-electronics.png`,
    `${import.meta.env.BASE_URL}images/hero-fashion.png`
  ];

  return (
    <Layout>
      {/* Categories Bar */}
      <div className="bg-card shadow-sm border-b mb-2">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex justify-between items-center overflow-x-auto no-scrollbar gap-8">
            {categories.map((cat) => (
              <Link key={cat.id} href={`/products?category=${cat.slug}`} className="flex flex-col items-center gap-2 group min-w-[64px]">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden group-hover:shadow-md transition-all">
                  {/* Using category names to seed unsplash placeholders for category icons */}
                  <img 
                    src={`https://source.unsplash.com/100x100/?${cat.slug},minimal`} 
                    alt={cat.name} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1606180371465-b77826359560?w=100&h=100&fit=crop";
                    }}
                  />
                </div>
                <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors whitespace-nowrap">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Hero Carousel */}
      <div className="max-w-7xl mx-auto px-2 sm:px-4 mb-4">
        <div className="overflow-hidden rounded-sm shadow-sm" ref={emblaRef}>
          <div className="flex">
            {banners.map((src, index) => (
              <div key={index} className="flex-[0_0_100%] min-w-0 relative aspect-[21/9] sm:aspect-[16/5] md:aspect-[16/4]">
                <img 
                  src={src} 
                  alt={`Banner ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Deals Section */}
      <div className="max-w-7xl mx-auto px-2 sm:px-4 mb-6">
        <div className="bg-card shadow-sm rounded-sm overflow-hidden">
          <div className="flex items-center justify-between p-4 sm:p-5 border-b">
            <h2 className="text-xl font-bold">Best of Electronics</h2>
            <Link href="/products?category=electronics" className="bg-primary text-white p-2 rounded-full hover:bg-primary/90 transition-colors">
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
          
          <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {isProdLoading ? (
              Array(6).fill(0).map((_, i) => (
                <div key={i} className="animate-pulse space-y-3">
                  <div className="bg-slate-200 aspect-square rounded-sm"></div>
                  <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                </div>
              ))
            ) : (
              products.slice(0, 6).map((product) => (
                <div key={product.id} className="text-center group border border-transparent hover:border-border rounded-md p-2 transition-all cursor-pointer">
                  <Link href={`/products/${product.id}`}>
                    <div className="aspect-square bg-white rounded-sm overflow-hidden mb-3 p-2 flex items-center justify-center">
                      <img 
                        src={product.images[0]} 
                        alt={product.name} 
                        className="object-contain w-full h-full group-hover:scale-105 transition-transform" 
                      />
                    </div>
                    <h3 className="font-medium text-sm text-foreground truncate">{product.name}</h3>
                    <p className="text-success font-semibold text-sm mt-1">From ₹{product.price}</p>
                    <p className="text-muted-foreground text-xs mt-1 truncate">{product.brand}</p>
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Featured Products Grid */}
      <div className="max-w-7xl mx-auto px-2 sm:px-4 mb-8">
        <h2 className="text-xl font-bold mb-4 px-1">Suggested for You</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

    </Layout>
  );
}
