import { Layout } from "@/components/layout/Layout";
import { useRoute, Link } from "wouter";
import { useGetOrder } from "@workspace/api-client-react";
import { CheckCircle2, Package, MapPin } from "lucide-react";

export default function OrderConfirmation() {
  const [, params] = useRoute("/orders/:id");
  const id = parseInt(params?.id || "0", 10);
  
  const { data: order, isLoading } = useGetOrder(id, {
    query: {
      enabled: !!id
    }
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-[50vh]">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </Layout>
    );
  }

  if (!order) {
    return (
      <Layout>
        <div className="text-center py-20 text-xl font-medium">Order not found</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        
        {/* Success Header */}
        <div className="bg-card p-8 rounded-sm shadow-sm text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-success/10 rounded-full mb-4">
            <CheckCircle2 className="w-10 h-10 text-success" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Order Placed Successfully!</h1>
          <p className="text-muted-foreground">Thank you for your purchase.</p>
          <div className="mt-6 flex justify-center gap-4">
            <Link href="/orders" className="px-6 py-2 border rounded-sm font-medium hover:bg-gray-50 transition-colors">
              View Order Details
            </Link>
            <Link href="/" className="px-6 py-2 bg-primary text-white rounded-sm font-medium shadow hover:shadow-md transition-shadow">
              Continue Shopping
            </Link>
          </div>
        </div>

        {/* Order Details */}
        <div className="bg-card rounded-sm shadow-sm overflow-hidden border">
          <div className="p-4 border-b bg-gray-50 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
            <div>
              <span className="text-muted-foreground text-sm">Order ID:</span>
              <span className="ml-2 font-semibold">{order.orderId}</span>
            </div>
            <div>
              <span className="text-muted-foreground text-sm">Placed on:</span>
              <span className="ml-2 font-medium">{new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div>
              <span className="bg-success text-white px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wider">{order.status}</span>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Items */}
            <div>
              <h3 className="flex items-center gap-2 font-semibold text-lg mb-4 pb-2 border-b">
                <Package className="w-5 h-5 text-primary" /> Items Ordered
              </h3>
              <div className="space-y-4">
                {order.items.map(item => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-16 h-16 border rounded bg-white flex items-center justify-center p-1 shrink-0">
                      {item.productImage ? (
                        <img src={item.productImage} alt={item.productName} className="max-w-full max-h-full object-contain mix-blend-multiply" />
                      ) : (
                        <Package className="w-8 h-8 text-gray-300" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-medium text-sm line-clamp-2 leading-snug hover:text-primary transition-colors cursor-pointer">
                        <Link href={`/products/${item.productId}`}>{item.productName}</Link>
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">Qty: {item.quantity}</p>
                      <p className="font-semibold mt-1">₹{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Address */}
            <div>
              <h3 className="flex items-center gap-2 font-semibold text-lg mb-4 pb-2 border-b">
                <MapPin className="w-5 h-5 text-primary" /> Delivery Address
              </h3>
              <div className="bg-gray-50 p-4 rounded border">
                <p className="font-semibold mb-1">{order.shippingAddress.name}</p>
                <p className="text-sm text-muted-foreground mb-1">{order.shippingAddress.phone}</p>
                <p className="text-sm leading-relaxed mt-2">
                  {order.shippingAddress.addressLine1}<br/>
                  {order.shippingAddress.city}, {order.shippingAddress.state}<br/>
                  <span className="font-semibold">{order.shippingAddress.pincode}</span>
                </p>
              </div>

              {/* Total */}
              <div className="mt-6 bg-primary/5 p-4 rounded border border-primary/20 flex justify-between items-center">
                <span className="font-bold text-lg text-primary">Total Amount</span>
                <span className="font-bold text-2xl text-primary">₹{order.total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
}
