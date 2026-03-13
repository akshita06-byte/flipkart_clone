import { Layout } from "@/components/layout/Layout";
import { useGetProduct, useAddToCart, useAddToWishlist } from "@workspace/api-client-react";
import { useRoute, useLocation, Link } from "wouter";
import { ShoppingCart, Zap, Star, Heart, Tag, ShieldCheck } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { STATIC_PRODUCTS } from "@/lib/static-data";

export default function ProductDetail() {
  const [, params] = useRoute("/products/:id");
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const id = parseInt(params?.id || "0", 10);
  
  // Provide static fallback for immediate visual render if needed
  const staticFallback = STATIC_PRODUCTS.find(p => p.id === id);

  const { data: apiProduct, isLoading } = useGetProduct(id, {
    query: {
      enabled: !!id,
      retry: 1
    }
  });

  const product = apiProduct || staticFallback;

  const [selectedImage, setSelectedImage] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });

  useEffect(() => {
    if (emblaApi) emblaApi.scrollTo(selectedImage);
  }, [selectedImage, emblaApi]);

  const addToCartMutation = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to Cart successfully!" });
        setLocation("/cart");
      },
      onError: () => {
        toast({ title: "Failed to add to cart", variant: "destructive" });
      }
    }
  });

  const addToWishlistMutation = useAddToWishlist({
    mutation: {
      onSuccess: () => toast({ title: "Added to Wishlist" })
    }
  });

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast({ title: "Please login to add items", variant: "destructive" });
      setLocation("/auth");
      return;
    }
    if (product) {
      addToCartMutation.mutate({ data: { productId: product.id, quantity: 1 } });
    }
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      toast({ title: "Please login to buy", variant: "destructive" });
      setLocation("/auth");
      return;
    }
    if (product) {
      addToCartMutation.mutate({ data: { productId: product.id, quantity: 1 } }, {
        onSuccess: () => setLocation("/checkout")
      });
    }
  };

  if (isLoading && !product) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse flex gap-8">
          <div className="w-[40%] bg-slate-200 aspect-[4/5] rounded-sm"></div>
          <div className="flex-1 space-y-6">
            <div className="h-8 bg-slate-200 w-3/4 rounded"></div>
            <div className="h-6 bg-slate-200 w-1/4 rounded"></div>
            <div className="h-12 bg-slate-200 w-1/3 rounded"></div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[50vh] text-xl font-medium">Product not found</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-0 sm:px-4 py-4 sm:py-6 bg-white sm:bg-transparent">
        <div className="bg-card sm:rounded-sm sm:shadow-sm flex flex-col md:flex-row">
          
          {/* Left Column: Images & Buttons */}
          <div className="w-full md:w-[40%] shrink-0 p-4 md:p-6 border-b md:border-b-0 md:border-r border-border sticky top-[60px]">
            <div className="flex flex-col sm:flex-row-reverse gap-4">
              
              {/* Main Image Gallery */}
              <div className="flex-1 relative aspect-[4/5] border rounded-sm overflow-hidden" ref={emblaRef}>
                <div className="flex h-full">
                  {product.images.map((img, i) => (
                    <div key={i} className="flex-[0_0_100%] h-full flex items-center justify-center p-4">
                      <img src={img} alt={product.name} className="max-w-full max-h-full object-contain" />
                    </div>
                  ))}
                </div>
                <button 
                  className="absolute top-4 right-4 p-2 rounded-full bg-white shadow border text-gray-400 hover:text-accent"
                  onClick={() => isAuthenticated && addToWishlistMutation.mutate({ productId: product.id })}
                >
                  <Heart className="w-6 h-6" />
                </button>
              </div>

              {/* Thumbnails (Left side on desktop, bottom on mobile) */}
              <div className="flex sm:flex-col gap-2 overflow-auto no-scrollbar sm:w-16 shrink-0">
                {product.images.map((img, i) => (
                  <button 
                    key={i} 
                    onMouseEnter={() => setSelectedImage(i)}
                    onClick={() => setSelectedImage(i)}
                    className={`w-14 h-14 sm:w-16 sm:h-16 shrink-0 border-2 rounded-sm p-1 flex items-center justify-center transition-colors ${selectedImage === i ? 'border-primary' : 'border-border hover:border-primary/50'}`}
                  >
                    <img src={img} alt="thumbnail" className="max-w-full max-h-full object-contain" />
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 sm:gap-4 mt-6 fixed sm:static bottom-0 left-0 w-full sm:w-auto p-4 sm:p-0 bg-white sm:bg-transparent z-40 border-t sm:border-0 shadow-[0_-4px_6px_rgba(0,0,0,0.05)] sm:shadow-none">
              <button 
                onClick={handleAddToCart}
                disabled={addToCartMutation.isPending}
                className="flex-1 flex items-center justify-center gap-2 bg-[#ff9f00] hover:bg-[#ff9f00]/90 text-white py-4 sm:py-3 px-4 rounded-sm font-semibold text-lg transition-colors shadow-sm"
              >
                <ShoppingCart className="w-5 h-5 fill-current" /> 
                {addToCartMutation.isPending ? "ADDING..." : "ADD TO CART"}
              </button>
              <button 
                onClick={handleBuyNow}
                className="flex-1 flex items-center justify-center gap-2 bg-[#fb641b] hover:bg-[#fb641b]/90 text-white py-4 sm:py-3 px-4 rounded-sm font-semibold text-lg transition-colors shadow-sm"
              >
                <Zap className="w-5 h-5 fill-current" /> BUY NOW
              </button>
            </div>
          </div>

          {/* Right Column: Product Details */}
          <div className="flex-1 p-4 md:p-6 pb-24 sm:pb-6">
            <div className="text-sm text-muted-foreground mb-2">
              <Link href="/" className="hover:text-primary">Home</Link> {'>'} <Link href={`/products?category=${product.category}`} className="hover:text-primary capitalize">{product.category}</Link> {'>'} <span className="text-foreground">{product.name}</span>
            </div>

            <h1 className="text-xl sm:text-2xl text-foreground font-medium mb-2 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mb-4">
              {product.rating && (
                <div className="flex items-center gap-1 bg-success text-white px-2 py-1 rounded text-sm font-bold shadow-sm">
                  {product.rating} <Star className="w-4 h-4 fill-current" />
                </div>
              )}
              <span className="text-muted-foreground font-medium text-sm">
                {product.reviewCount?.toLocaleString() || 0} Ratings & Reviews
              </span>
              <img src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/fa_62673a.png" alt="assured" className="h-5" />
            </div>

            <div className="flex items-end gap-3 mb-4">
              <span className="text-3xl font-bold text-foreground">
                ₹{product.price.toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-muted-foreground line-through text-lg mb-1">
                  ₹{product.originalPrice.toLocaleString()}
                </span>
              )}
              {product.discount && (
                <span className="text-success font-bold text-lg mb-1 tracking-tight">
                  {product.discount}% off
                </span>
              )}
            </div>

            {/* Offers */}
            <div className="space-y-3 mb-8">
              <h3 className="font-semibold text-foreground mb-2">Available offers</h3>
              <div className="flex items-start gap-2 text-sm">
                <Tag className="w-5 h-5 text-success shrink-0" />
                <span><strong className="font-semibold">Bank Offer:</strong> 5% Cashback on Flipkart Axis Bank Card <span className="text-primary font-medium cursor-pointer">T&C</span></span>
              </div>
              <div className="flex items-start gap-2 text-sm">
                <Tag className="w-5 h-5 text-success shrink-0" />
                <span><strong className="font-semibold">Special Price:</strong> Get extra 10% off (price inclusive of cashback/coupon) <span className="text-primary font-medium cursor-pointer">T&C</span></span>
              </div>
            </div>

            {/* Highlights & Services */}
            <div className="flex flex-col sm:flex-row gap-8 py-6 border-t border-border">
              {/* Highlights */}
              {product.highlights && product.highlights.length > 0 && (
                <div className="flex-1">
                  <div className="text-muted-foreground font-medium mb-3 w-24">Highlights</div>
                  <ul className="space-y-2 list-disc list-inside ml-4 text-sm text-foreground">
                    {product.highlights.map((highlight, idx) => (
                      <li key={idx} className="pl-1">{highlight}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {/* Services */}
              <div className="flex-1">
                <div className="text-muted-foreground font-medium mb-3 w-24">Services</div>
                <ul className="space-y-3 text-sm text-foreground">
                  <li className="flex gap-3"><ShieldCheck className="w-5 h-5 text-primary" /> 1 Year Warranty</li>
                  <li className="flex gap-3"><ShieldCheck className="w-5 h-5 text-primary" /> 7 Days Replacement Policy</li>
                  <li className="flex gap-3"><ShieldCheck className="w-5 h-5 text-primary" /> Cash on Delivery available</li>
                </ul>
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <div className="py-6 border-t border-border">
                <h3 className="text-lg font-semibold mb-4">Product Description</h3>
                <p className="text-sm text-foreground/80 leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Specs */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="py-6 border-t border-border">
                <h3 className="text-lg font-semibold mb-4">Specifications</h3>
                <div className="border rounded-sm">
                  {Object.entries(product.specifications).map(([key, value], idx) => (
                    <div key={key} className={`flex text-sm p-4 ${idx !== 0 ? 'border-t' : ''}`}>
                      <div className="w-1/3 text-muted-foreground">{key}</div>
                      <div className="w-2/3 text-foreground font-medium">{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
