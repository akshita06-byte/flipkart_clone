import { Layout } from "@/components/layout/Layout";
import { Link, useLocation } from "wouter";
import { useGetCart, useUpdateCartItem, useRemoveFromCart } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { ShieldCheck, Loader2 } from "lucide-react";

export default function Cart() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const { data: cart, isLoading, refetch } = useGetCart({
    query: {
      enabled: isAuthenticated,
      retry: 1
    }
  });

  const updateMutation = useUpdateCartItem();
  const removeMutation = useRemoveFromCart();

  const handleQuantity = (productId: number, currentQty: number, change: number) => {
    const newQty = currentQty + change;
    if (newQty < 1) return;
    updateMutation.mutate(
      { productId, data: { quantity: newQty } },
      { onSuccess: () => refetch() }
    );
  };

  const handleRemove = (productId: number) => {
    removeMutation.mutate(
      { productId },
      { onSuccess: () => refetch() }
    );
  };

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] bg-white m-4 rounded-sm shadow-sm p-8 text-center">
          <img src={`${import.meta.env.BASE_URL}images/empty-cart.png`} alt="Missing Cart" className="w-64 h-64 mix-blend-multiply opacity-80 mb-6" />
          <h2 className="text-xl font-bold mb-2">Missing Cart items?</h2>
          <p className="text-muted-foreground text-sm mb-6">Login to see the items you added previously</p>
          <Link href="/auth" className="bg-[#fb641b] text-white px-10 py-2.5 rounded-sm font-medium shadow-sm hover:shadow-md transition-shadow">
            Login
          </Link>
        </div>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-[50vh]">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-8 flex flex-col lg:flex-row gap-4 sm:gap-6">
        
        {/* Left Side: Cart Items */}
        <div className="flex-1">
          {isEmpty ? (
            <div className="bg-card rounded-sm shadow-sm p-8 text-center min-h-[50vh] flex flex-col justify-center items-center">
              <img src={`${import.meta.env.BASE_URL}images/empty-cart.png`} alt="Empty Cart" className="w-64 h-64 mix-blend-multiply opacity-80 mb-6" />
              <h2 className="text-xl font-semibold mb-2">Your cart is empty!</h2>
              <p className="text-muted-foreground text-sm mb-6">Add items to it now.</p>
              <Link href="/" className="bg-primary text-white px-10 py-2.5 rounded-sm font-medium shadow-sm hover:shadow-md transition-shadow">
                Shop Now
              </Link>
            </div>
          ) : (
            <div className="bg-card rounded-sm shadow-sm overflow-hidden">
              <div className="p-4 border-b bg-white flex justify-between items-center">
                <h2 className="font-semibold text-lg">My Cart ({cart.itemCount})</h2>
                <div className="flex items-center gap-2 text-sm text-foreground font-medium">
                  <ShieldCheck className="w-5 h-5 text-primary" /> 
                  100% Safe and Secure Payments
                </div>
              </div>
              
              <div className="divide-y divide-border">
                {cart.items.map((item) => (
                  <div key={item.id} className="p-4 sm:p-6 bg-white flex flex-col sm:flex-row gap-4 sm:gap-6">
                    {/* Item Image */}
                    <div className="w-full sm:w-32 shrink-0 flex flex-col items-center gap-4">
                      <Link href={`/products/${item.product.id}`} className="block h-32 relative">
                        <img 
                          src={item.product.images[0]} 
                          alt={item.product.name} 
                          className="w-full h-full object-contain mix-blend-multiply"
                        />
                      </Link>
                      
                      {/* Quantity Control */}
                      <div className="flex items-center justify-center gap-3">
                        <button 
                          onClick={() => handleQuantity(item.productId, item.quantity, -1)}
                          disabled={item.quantity <= 1 || updateMutation.isPending}
                          className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center text-xl font-medium bg-gray-50 hover:bg-gray-100 disabled:opacity-50"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-medium border px-1 rounded-sm">
                          {item.quantity}
                        </span>
                        <button 
                          onClick={() => handleQuantity(item.productId, item.quantity, 1)}
                          disabled={updateMutation.isPending}
                          className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center text-lg font-medium bg-gray-50 hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Item Details */}
                    <div className="flex-1">
                      <Link href={`/products/${item.product.id}`} className="hover:text-primary transition-colors">
                        <h3 className="font-medium text-foreground line-clamp-2 leading-tight mb-1">
                          {item.product.name}
                        </h3>
                      </Link>
                      <p className="text-sm text-muted-foreground mb-3">{item.product.brand}</p>
                      
                      <div className="flex items-end gap-2 mb-4">
                        <span className="font-bold text-lg text-foreground">
                          ₹{(item.product.price * item.quantity).toLocaleString()}
                        </span>
                        {item.product.originalPrice && (
                          <span className="text-sm text-muted-foreground line-through mb-0.5">
                            ₹{(item.product.originalPrice * item.quantity).toLocaleString()}
                          </span>
                        )}
                        {item.product.discount && (
                          <span className="text-sm text-success font-semibold tracking-tight mb-0.5">
                            {item.product.discount}% Off
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-6 mt-4 pt-4 border-t border-dashed">
                        <button 
                          className="font-medium text-foreground hover:text-primary transition-colors tracking-wide"
                        >
                          SAVE FOR LATER
                        </button>
                        <button 
                          onClick={() => handleRemove(item.productId)}
                          className="font-medium text-foreground hover:text-primary transition-colors tracking-wide"
                        >
                          REMOVE
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-white border-t flex justify-end sticky bottom-0 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                <button 
                  onClick={() => setLocation("/checkout")}
                  className="bg-[#fb641b] text-white px-12 py-3 rounded-sm font-semibold shadow-sm hover:shadow-md transition-shadow text-lg w-full sm:w-auto"
                >
                  PLACE ORDER
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Price Details */}
        {!isEmpty && (
          <div className="w-full lg:w-[350px] shrink-0 sticky top-[80px]">
            <div className="bg-card rounded-sm shadow-sm overflow-hidden">
              <div className="p-4 border-b">
                <h3 className="text-muted-foreground font-semibold uppercase text-sm tracking-wide">
                  Price Details
                </h3>
              </div>
              <div className="p-4 space-y-4 font-medium text-sm text-foreground">
                <div className="flex justify-between">
                  <span>Price ({cart.itemCount} items)</span>
                  <span>₹{cart.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-success">
                  <span>Discount</span>
                  <span>- ₹0</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charges</span>
                  <span className="text-success border-b border-dashed pb-1 border-success">Free</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t border-dashed pt-4">
                  <span>Total Amount</span>
                  <span>₹{cart.total.toLocaleString()}</span>
                </div>
                <div className="text-success font-semibold pt-2">
                  You will save ₹0 on this order
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </Layout>
  );
}
