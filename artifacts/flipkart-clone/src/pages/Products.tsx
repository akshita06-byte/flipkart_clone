import { Layout } from "@/components/layout/Layout";
import { ProductCard } from "@/components/ProductCard";
import { useGetProducts, useGetCategories } from "@workspace/api-client-react";
import { STATIC_PRODUCTS, STATIC_CATEGORIES } from "@/lib/static-data";
import { useLocation, useSearch, Link } from "wouter";
import { useState, useEffect } from "react";
import { Filter, ChevronDown } from "lucide-react";

export default function Products() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const initialCategory = searchParams.get("category") || "";
  const initialSearch = searchParams.get("search") || "";
  
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("relevance");
  const [, setLocation] = useLocation();

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const { data, isLoading } = useGetProducts({
    category: category || undefined,
    search: initialSearch || undefined,
    sortBy: sort !== "relevance" ? sort : undefined,
  });

  const { data: catData } = useGetCategories();
  const categories = catData?.length ? catData : STATIC_CATEGORIES;
  
  // Use static products as fallback ONLY if we don't have API data and aren't searching
  let products = data?.products || [];
  if (products.length === 0 && !initialSearch && !category) {
    products = STATIC_PRODUCTS;
  }

  const handleCategoryChange = (slug: string) => {
    setCategory(slug);
    const params = new URLSearchParams(searchString);
    if (slug) params.set("category", slug);
    else params.delete("category");
    setLocation(`/products?${params.toString()}`);
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-6 flex flex-col md:flex-row gap-4 sm:gap-6 items-start">
        
        {/* Sidebar Filters */}
        <div className="w-full md:w-64 shrink-0 bg-card rounded-sm shadow-sm p-4 sticky top-[80px]">
          <div className="flex items-center gap-2 font-bold text-lg border-b pb-3 mb-4">
            <Filter className="w-5 h-5 text-muted-foreground" /> Filters
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="font-medium text-xs text-muted-foreground uppercase tracking-wider mb-3">Categories</h3>
              <div className="space-y-2">
                <button 
                  onClick={() => handleCategoryChange("")}
                  className={`block text-sm w-full text-left transition-colors ${!category ? 'text-primary font-semibold' : 'text-foreground hover:text-primary'}`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryChange(cat.slug)}
                    className={`block text-sm w-full text-left transition-colors ${category === cat.slug ? 'text-primary font-semibold' : 'text-foreground hover:text-primary'}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Price Filter Mockup */}
            <div className="pt-4 border-t">
              <h3 className="font-medium text-xs text-muted-foreground uppercase tracking-wider mb-4">Price</h3>
              <div className="flex items-center gap-2">
                <select className="bg-white border rounded-sm text-sm p-1.5 flex-1 outline-none focus:border-primary">
                  <option>Min</option>
                  <option>₹500</option>
                  <option>₹1000</option>
                </select>
                <span className="text-muted-foreground text-xs">to</span>
                <select className="bg-white border rounded-sm text-sm p-1.5 flex-1 outline-none focus:border-primary">
                  <option>₹5000+</option>
                  <option>₹10000+</option>
                  <option>Max</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 bg-card rounded-sm shadow-sm p-4 w-full">
          {/* Breadcrumb & Title */}
          <div className="border-b pb-3 mb-4">
            <div className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
              <Link href="/" className="hover:text-primary">Home</Link>
              <ChevronRight className="w-3 h-3" />
              <span>Products</span>
              {category && (
                <>
                  <ChevronRight className="w-3 h-3" />
                  <span className="capitalize">{category}</span>
                </>
              )}
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h1 className="text-xl font-bold">
                {initialSearch ? `Showing results for "${initialSearch}"` : (category ? `${category} Products` : "All Products")}
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  (Showing {products.length} products)
                </span>
              </h1>
              
              <div className="flex items-center text-sm font-medium">
                <span className="text-foreground mr-3">Sort By</span>
                <div className="flex gap-4">
                  <button 
                    onClick={() => setSort("relevance")}
                    className={`pb-1 border-b-2 transition-colors ${sort === 'relevance' ? 'border-primary text-primary' : 'border-transparent text-foreground hover:text-primary'}`}
                  >
                    Relevance
                  </button>
                  <button 
                    onClick={() => setSort("price_asc")}
                    className={`pb-1 border-b-2 transition-colors ${sort === 'price_asc' ? 'border-primary text-primary' : 'border-transparent text-foreground hover:text-primary'}`}
                  >
                    Price - Low to High
                  </button>
                  <button 
                    onClick={() => setSort("price_desc")}
                    className={`pb-1 border-b-2 transition-colors ${sort === 'price_desc' ? 'border-primary text-primary' : 'border-transparent text-foreground hover:text-primary'}`}
                  >
                    Price - High to Low
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array(8).fill(0).map((_, i) => (
                <div key={i} className="animate-pulse bg-slate-100 rounded-md aspect-[3/4]"></div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 border-l border-t">
              {products.map((product) => (
                <div key={product.id} className="border-r border-b">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <img src={`${import.meta.env.BASE_URL}images/empty-cart.png`} alt="No results" className="w-48 h-48 opacity-50 mix-blend-multiply mb-6" />
              <h2 className="text-2xl font-bold mb-2">Sorry, no results found!</h2>
              <p className="text-muted-foreground">Please check the spelling or try searching for something else</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function ChevronRight({ className }: { className?: string }) {
  return <ChevronDown className={`-rotate-90 ${className}`} />;
}
