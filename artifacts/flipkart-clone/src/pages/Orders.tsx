import { Layout } from "@/components/layout/Layout";
import { Link } from "wouter";
import { useGetOrders } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Package, ChevronRight, Filter } from "lucide-react";

export default function Orders() {
  const { isAuthenticated } = useAuth();
  
  const { data: orders, isLoading } = useGetOrders({
    query: {
      enabled: isAuthenticated
    }
  });

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="text-center py-20 bg-white m-4 rounded shadow-sm">
          <h2 className="text-xl font-bold mb-4">Please login to view your orders</h2>
          <Link href="/auth" className="bg-primary text-white px-8 py-2 rounded-sm font-medium shadow-sm hover:shadow-md transition-shadow">
            Login
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row gap-6">
        
        {/* Sidebar Filters */}
        <div className="w-full md:w-64 shrink-0">
          <div className="bg-card rounded-sm shadow-sm p-4 sticky top-[80px]">
            <div className="flex items-center gap-2 font-bold text-lg border-b pb-3 mb-4 uppercase text-muted-foreground tracking-wide">
              Filters
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-sm mb-3">ORDER STATUS</h3>
                <label className="flex items-center gap-3 mb-2 cursor-pointer hover:text-primary transition-colors">
                  <input type="checkbox" className="w-4 h-4 accent-primary" />
                  <span className="text-sm">On the way</span>
                </label>
                <label className="flex items-center gap-3 mb-2 cursor-pointer hover:text-primary transition-colors">
                  <input type="checkbox" className="w-4 h-4 accent-primary" />
                  <span className="text-sm">Delivered</span>
                </label>
                <label className="flex items-center gap-3 mb-2 cursor-pointer hover:text-primary transition-colors">
                  <input type="checkbox" className="w-4 h-4 accent-primary" />
                  <span className="text-sm">Cancelled</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer hover:text-primary transition-colors">
                  <input type="checkbox" className="w-4 h-4 accent-primary" />
                  <span className="text-sm">Returned</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Main Orders List */}
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-2 mb-2 px-1">
            <Link href="/" className="text-xs font-medium text-primary hover:underline">Home</Link>
            <ChevronRight className="w-3 h-3 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">My Orders</span>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-32 bg-white animate-pulse rounded-sm shadow-sm border border-transparent"></div>
              ))}
            </div>
          ) : !orders || orders.length === 0 ? (
            <div className="bg-white rounded-sm shadow-sm p-12 text-center border border-border">
              <img src={`${import.meta.env.BASE_URL}images/empty-cart.png`} alt="No Orders" className="w-48 h-48 mx-auto opacity-50 mb-6 mix-blend-multiply" />
              <h2 className="text-xl font-bold mb-2">You have no orders</h2>
              <p className="text-muted-foreground text-sm mb-6">Start shopping now!</p>
              <Link href="/" className="bg-primary text-white px-8 py-2 rounded-sm font-medium shadow-sm hover:shadow-md transition-shadow">
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-card rounded-sm shadow-sm border border-transparent hover:border-border transition-all overflow-hidden group">
                  {order.items.map((item, idx) => (
                    <Link key={item.id} href={`/orders/${order.id}`} className={`flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 sm:p-6 ${idx !== 0 ? 'border-t' : ''}`}>
                      <div className="w-20 h-20 shrink-0">
                        {item.productImage ? (
                          <img src={item.productImage} alt={item.productName} className="w-full h-full object-contain mix-blend-multiply" />
                        ) : (
                          <div className="w-full h-full bg-slate-100 flex items-center justify-center rounded"><Package className="text-gray-400" /></div>
                        )}
                      </div>
                      
                      <div className="flex-1 text-center sm:text-left">
                        <h3 className="font-medium text-sm text-foreground hover:text-primary transition-colors line-clamp-2">
                          {item.productName}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-2">Qty: {item.quantity}</p>
                      </div>

                      <div className="w-32 text-center sm:text-left font-bold text-lg">
                        ₹{(item.price * item.quantity).toLocaleString()}
                      </div>

                      <div className="w-full sm:w-1/3 flex flex-col gap-1 items-center sm:items-start text-sm">
                        <div className="flex items-center gap-2 font-medium">
                          <div className="w-2.5 h-2.5 rounded-full bg-success"></div>
                          {order.status}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          On {new Date(order.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </Layout>
  );
}
