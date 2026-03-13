import { Layout } from "@/components/layout/Layout";
import { Link } from "wouter";
import { useGetWishlist, useRemoveFromWishlist } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Trash2 } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";

export default function Wishlist() {
  const { isAuthenticated } = useAuth();
  
  const { data: wishlistItems, isLoading, refetch } = useGetWishlist({
    query: {
      enabled: isAuthenticated
    }
  });

  const removeMutation = useRemoveFromWishlist({
    mutation: {
      onSuccess: () => refetch()
    }
  });

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="text-center py-20 bg-white m-4 rounded shadow-sm">
          <h2 className="text-xl font-bold mb-4">Please login to view your wishlist</h2>
          <Link href="/auth" className="bg-primary text-white px-8 py-2 rounded-sm font-medium shadow-sm hover:shadow-md transition-shadow">
            Login
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          My Wishlist 
          <span className="text-sm font-normal text-muted-foreground mt-1">
            ({wishlistItems?.length || 0} items)
          </span>
        </h1>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="animate-pulse bg-slate-100 rounded-sm aspect-[3/4]"></div>
            ))}
          </div>
        ) : !wishlistItems || wishlistItems.length === 0 ? (
          <div className="bg-white rounded-sm shadow-sm p-12 text-center border border-border">
            <h2 className="text-xl font-bold mb-2">Empty Wishlist</h2>
            <p className="text-muted-foreground text-sm mb-6">You have no items in your wishlist. Start adding!</p>
            <Link href="/" className="bg-primary text-white px-8 py-2 rounded-sm font-medium shadow-sm hover:shadow-md transition-shadow">
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-l border-t border-border bg-white rounded-sm shadow-sm">
            {wishlistItems.map((item) => (
              <div key={item.id} className="relative border-r border-b border-border group">
                <ProductCard product={{...item.product, inWishlist: true}} onWishlistToggle={refetch} />
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
