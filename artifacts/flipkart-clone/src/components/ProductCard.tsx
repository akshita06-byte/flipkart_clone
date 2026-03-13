import { Link } from "wouter";
import { Heart, Star } from "lucide-react";
import { Product, useAddToWishlist, useRemoveFromWishlist } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useQueryClient } from "@tanstack/react-query";
import { getGetWishlistQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface ProductCardProps {
  product: Product;
  onWishlistToggle?: () => void;
}

export function ProductCard({ product, onWishlistToggle }: ProductCardProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isWishlisted, setIsWishlisted] = useState(product.inWishlist || false);
  
  const addMutation = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        setIsWishlisted(true);
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
        toast({ title: "Added to your Wishlist" });
        onWishlistToggle?.();
      }
    }
  });

  const removeMutation = useRemoveFromWishlist({
    mutation: {
      onSuccess: () => {
        setIsWishlisted(false);
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
        toast({ title: "Removed from your Wishlist" });
        onWishlistToggle?.();
      }
    }
  });

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast({ title: "Please login to add to wishlist", variant: "destructive" });
      return;
    }

    if (isWishlisted) {
      removeMutation.mutate({ productId: product.id });
    } else {
      addMutation.mutate({ productId: product.id });
    }
  };

  const imageSrc = product.images?.[0] || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80";

  return (
    <Link href={`/products/${product.id}`} className="group block bg-card rounded-md p-4 transition-all duration-300 hover:shadow-[0_3px_16px_0_rgba(0,0,0,0.11)] relative border border-transparent hover:border-border">
      
      {/* Wishlist Button */}
      <button 
        onClick={handleWishlist}
        className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-white/80 shadow-sm hover:shadow-md transition-all text-gray-400 hover:text-accent"
      >
        <Heart className={`w-5 h-5 transition-colors ${isWishlisted ? "fill-accent text-accent" : ""}`} />
      </button>

      {/* Image */}
      <div className="relative w-full aspect-[4/5] mb-4 overflow-hidden rounded-sm flex items-center justify-center bg-white">
        <img 
          src={imageSrc} 
          alt={product.name} 
          className="object-contain w-full h-full mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      </div>

      {/* Content */}
      <div className="space-y-1">
        <div className="text-muted-foreground text-sm font-medium">{product.brand}</div>
        <h3 className="text-foreground text-sm font-medium line-clamp-2 leading-tight group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        
        {/* Rating */}
        <div className="flex items-center gap-2 pt-1">
          {product.rating && (
            <div className="bg-success text-white px-1.5 py-0.5 rounded text-xs font-bold flex items-center gap-1">
              {product.rating} <Star className="w-3 h-3 fill-current" />
            </div>
          )}
          {product.reviewCount && (
            <span className="text-muted-foreground text-xs font-medium">({product.reviewCount})</span>
          )}
          <img src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/fa_62673a.png" alt="assured" className="h-[18px] ml-auto" />
        </div>

        {/* Price */}
        <div className="flex items-center gap-2 pt-1 flex-wrap">
          <span className="text-foreground font-semibold text-lg">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
          {product.originalPrice && (
            <span className="text-muted-foreground text-sm line-through">
              ₹{product.originalPrice.toLocaleString('en-IN')}
            </span>
          )}
          {product.discount && (
            <span className="text-success text-sm font-semibold tracking-tight">
              {product.discount}% off
            </span>
          )}
        </div>
        
        {/* Stock Status */}
        <div className="pt-1">
          {product.stock === 0 ? (
            <span className="text-xs font-semibold text-red-500">Out of Stock</span>
          ) : product.stock <= 5 ? (
            <span className="text-xs font-semibold text-orange-500">Only {product.stock} left!</span>
          ) : (
            <span className="text-xs font-medium text-green-600">In Stock</span>
          )}
        </div>

        {/* Free Delivery */}
        <div className="text-xs font-medium text-foreground pt-0.5">
          Free delivery
        </div>
      </div>
    </Link>
  );
}
