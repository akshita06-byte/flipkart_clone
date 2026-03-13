import { Layout } from "@/components/layout/Layout";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGetCart, usePlaceOrder } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { ShieldCheck, Check } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const addressSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  pincode: z.string().min(6, "Valid pincode is required"),
  locality: z.string().optional(),
  addressLine1: z.string().min(5, "Address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
});

type AddressFormValues = z.infer<typeof addressSchema>;

export default function Checkout() {
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2>(1);
  const [paymentMethod, setPaymentMethod] = useState("COD");

  const { data: cart } = useGetCart({
    query: {
      enabled: isAuthenticated,
    }
  });

  const placeOrderMutation = usePlaceOrder({
    mutation: {
      onSuccess: (order) => {
        toast({ title: "Order placed successfully!" });
        setLocation(`/orders/${order.id}`);
      },
      onError: () => {
        toast({ title: "Failed to place order", variant: "destructive" });
      }
    }
  });

  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      name: user?.name || "",
      phone: user?.phone || "",
    }
  });

  const onAddressSubmit = (data: AddressFormValues) => {
    setStep(2);
  };

  const handlePlaceOrder = () => {
    if (!cart || cart.items.length === 0) return;
    
    const addressData = form.getValues();
    
    placeOrderMutation.mutate({
      data: {
        shippingAddress: {
          name: addressData.name,
          phone: addressData.phone,
          addressLine1: addressData.addressLine1,
          city: addressData.city,
          state: addressData.state,
          pincode: addressData.pincode
        },
        paymentMethod
      }
    });
  };

  if (!isAuthenticated || !cart || cart.items.length === 0) {
    setLocation("/cart");
    return null;
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-8 flex flex-col lg:flex-row gap-4 sm:gap-6">
        
        {/* Left Side: Steps */}
        <div className="flex-1 space-y-4">
          
          {/* Step 1: Login (Always completed here) */}
          <div className="bg-card rounded-sm shadow-sm overflow-hidden">
            <div className="bg-primary px-6 py-3 flex justify-between items-center text-white">
              <div className="flex items-center gap-4">
                <span className="bg-white text-primary w-6 h-6 flex items-center justify-center text-xs font-bold rounded-sm shadow-sm">1</span>
                <span className="font-medium text-sm tracking-wide uppercase">Login</span>
                <Check className="w-5 h-5 ml-2 text-white" />
              </div>
            </div>
            <div className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between">
              <div>
                <span className="font-semibold">{user?.name}</span>
                <span className="text-muted-foreground ml-4">{user?.email}</span>
              </div>
            </div>
          </div>

          {/* Step 2: Delivery Address */}
          <div className="bg-card rounded-sm shadow-sm overflow-hidden">
            <div className={`${step === 1 ? 'bg-primary text-white' : 'bg-white text-foreground border-b'} px-6 py-3 flex items-center gap-4 transition-colors`}>
              <span className={`${step === 1 ? 'bg-white text-primary' : 'bg-gray-200 text-gray-500'} w-6 h-6 flex items-center justify-center text-xs font-bold rounded-sm shadow-sm transition-colors`}>2</span>
              <span className="font-medium text-sm tracking-wide uppercase">Delivery Address</span>
              {step > 1 && <Check className="w-5 h-5 ml-2 text-primary" />}
            </div>
            
            {step === 1 && (
              <div className="p-6 bg-[#f5faff]">
                <form onSubmit={form.handleSubmit(onAddressSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <input {...form.register("name")} placeholder="Name" className="w-full border p-3 rounded-sm bg-white focus:border-primary outline-none" />
                      {form.formState.errors.name && <span className="text-red-500 text-xs mt-1 block">{form.formState.errors.name.message}</span>}
                    </div>
                    <div>
                      <input {...form.register("phone")} placeholder="10-digit mobile number" className="w-full border p-3 rounded-sm bg-white focus:border-primary outline-none" />
                      {form.formState.errors.phone && <span className="text-red-500 text-xs mt-1 block">{form.formState.errors.phone.message}</span>}
                    </div>
                    <div>
                      <input {...form.register("pincode")} placeholder="Pincode" className="w-full border p-3 rounded-sm bg-white focus:border-primary outline-none" />
                      {form.formState.errors.pincode && <span className="text-red-500 text-xs mt-1 block">{form.formState.errors.pincode.message}</span>}
                    </div>
                    <div>
                      <input {...form.register("locality")} placeholder="Locality" className="w-full border p-3 rounded-sm bg-white focus:border-primary outline-none" />
                    </div>
                  </div>
                  
                  <textarea {...form.register("addressLine1")} placeholder="Address (Area and Street)" rows={3} className="w-full border p-3 rounded-sm bg-white focus:border-primary outline-none resize-none"></textarea>
                  {form.formState.errors.addressLine1 && <span className="text-red-500 text-xs mt-1 block">{form.formState.errors.addressLine1.message}</span>}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <input {...form.register("city")} placeholder="City/District/Town" className="w-full border p-3 rounded-sm bg-white focus:border-primary outline-none" />
                      {form.formState.errors.city && <span className="text-red-500 text-xs mt-1 block">{form.formState.errors.city.message}</span>}
                    </div>
                    <div>
                      <input {...form.register("state")} placeholder="State" className="w-full border p-3 rounded-sm bg-white focus:border-primary outline-none" />
                      {form.formState.errors.state && <span className="text-red-500 text-xs mt-1 block">{form.formState.errors.state.message}</span>}
                    </div>
                  </div>

                  <button type="submit" className="bg-[#fb641b] text-white px-10 py-3 rounded-sm font-semibold shadow-sm hover:shadow-md transition-shadow mt-4">
                    DELIVER HERE
                  </button>
                </form>
              </div>
            )}
            
            {step === 2 && (
              <div className="px-6 py-4 flex justify-between items-center group">
                <div>
                  <span className="font-semibold">{form.getValues().name}</span> <span className="font-medium ml-2">{form.getValues().phone}</span>
                  <p className="text-sm text-foreground mt-1">{form.getValues().addressLine1}, {form.getValues().city}, {form.getValues().state} - <span className="font-semibold">{form.getValues().pincode}</span></p>
                </div>
                <button onClick={() => setStep(1)} className="text-primary font-medium border border-border px-4 py-2 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  Change
                </button>
              </div>
            )}
          </div>

          {/* Step 3: Order Summary (Simplified) */}
          <div className="bg-card rounded-sm shadow-sm overflow-hidden">
            <div className="bg-white border-b px-6 py-3 flex justify-between items-center text-foreground">
              <div className="flex items-center gap-4">
                <span className="bg-gray-200 text-gray-500 w-6 h-6 flex items-center justify-center text-xs font-bold rounded-sm shadow-sm">3</span>
                <span className="font-medium text-sm tracking-wide uppercase text-muted-foreground">Order Summary</span>
                <Check className="w-5 h-5 ml-2 text-primary" />
              </div>
            </div>
            <div className="px-6 py-4 text-sm font-medium">
              {cart.itemCount} items selected
            </div>
          </div>

          {/* Step 4: Payment Options */}
          <div className="bg-card rounded-sm shadow-sm overflow-hidden">
            <div className={`${step === 2 ? 'bg-primary text-white' : 'bg-white text-foreground border-b'} px-6 py-3 flex items-center gap-4 transition-colors`}>
              <span className={`${step === 2 ? 'bg-white text-primary' : 'bg-gray-200 text-gray-500'} w-6 h-6 flex items-center justify-center text-xs font-bold rounded-sm shadow-sm transition-colors`}>4</span>
              <span className="font-medium text-sm tracking-wide uppercase">Payment Options</span>
            </div>
            
            {step === 2 && (
              <div className="p-6">
                <div className="space-y-4">
                  <label className="flex items-center gap-4 cursor-pointer p-4 border rounded-sm hover:bg-gray-50 transition-colors">
                    <input type="radio" name="payment" value="UPI" checked={paymentMethod === "UPI"} onChange={(e) => setPaymentMethod(e.target.value)} className="w-5 h-5 accent-primary" />
                    <span className="font-medium">UPI (Google Pay, PhonePe, Paytm)</span>
                  </label>
                  <label className="flex items-center gap-4 cursor-pointer p-4 border rounded-sm hover:bg-gray-50 transition-colors">
                    <input type="radio" name="payment" value="CARD" checked={paymentMethod === "CARD"} onChange={(e) => setPaymentMethod(e.target.value)} className="w-5 h-5 accent-primary" />
                    <span className="font-medium">Credit / Debit / ATM Card</span>
                  </label>
                  <label className="flex items-center gap-4 cursor-pointer p-4 border rounded-sm hover:bg-gray-50 transition-colors bg-[#f5faff] border-primary/20">
                    <input type="radio" name="payment" value="COD" checked={paymentMethod === "COD"} onChange={(e) => setPaymentMethod(e.target.value)} className="w-5 h-5 accent-primary" />
                    <div>
                      <span className="font-medium block">Cash on Delivery</span>
                    </div>
                  </label>
                </div>
                <div className="mt-6 flex justify-end">
                  <button 
                    onClick={handlePlaceOrder}
                    disabled={placeOrderMutation.isPending}
                    className="bg-[#fb641b] text-white px-12 py-3 rounded-sm font-semibold shadow-sm hover:shadow-md transition-shadow text-lg flex items-center gap-2"
                  >
                    {placeOrderMutation.isPending ? "PROCESSING..." : "CONFIRM ORDER"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Price Details */}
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
            </div>
            <div className="p-4 bg-green-50 border-t flex items-center gap-2 text-success font-medium text-sm">
              <ShieldCheck className="w-5 h-5" />
              Safe and Secure Payments. Easy returns.
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
}
