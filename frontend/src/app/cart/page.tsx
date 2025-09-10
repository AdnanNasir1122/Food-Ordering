"use client";
import { useCart } from "@/store/cart";
import { useMemo, useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function CartPage() {
  const { data: session } = useSession();
  const role = (session as any)?.role as string | undefined;
  const token = (session as any)?.accessToken as string | undefined;
  const router = useRouter();
  const { items, setQuantity, remove, clear, restaurantId } = useCart();
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "card">("cod");

  const [settings, setSettings] = useState({ deliveryFee: 50, serviceFeePercent: 0 });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get("/analytics/settings");
        setSettings(response.data);
      } catch (error) {
        console.error("Failed to fetch settings:", error);
      }
    };
    fetchSettings();
  }, []);

  const totals = useMemo(() => {
    const subtotal = items.reduce((acc, it) => acc + it.price * it.quantity, 0);
    const deliveryFee = settings.deliveryFee || 50;
    const serviceFee = Math.round((subtotal * (settings.serviceFeePercent || 0)) / 100);
    return { subtotal, deliveryFee, serviceFee, total: subtotal + deliveryFee + serviceFee };
  }, [items, settings]);

  const checkout = async () => {
    if (!role) return router.push("/login");
    if (role !== "customer") return;
    if (!token) return router.push("/login");
    if (!restaurantId || items.length === 0) return;
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    await api.post("/orders", {
      restaurant: restaurantId,
      items: items.map((i) => ({
        dish: i.dishId,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
      })),
      deliveryAddress: deliveryAddress || "Default address",
      paymentMethod,
    });
    clear();
    router.push("/");
  };

  // Random placeholder image generator
  const getRandomImage = (id: string) => `https://picsum.photos/seed/${id}/80/80`;

  return (
    <div
      className="min-h-screen bg-gray-50 py-6 px-4 bg-cover bg-center"
      style={{
        backgroundImage: "url('1.jpg')",
      }}
    >
      {/* Overlay for better readability */}
      <div className="min-h-screen bg-black/30 flex items-start justify-center py-6 px-4">
        <div className="max-w-2xl w-full bg-white shadow-md rounded-lg p-5 relative z-10">
          <h1 className="text-xl font-semibold text-[#d70f64] mb-4 border-b pb-2">
            Your Cart
          </h1>

          {items.length === 0 ? (
            <div className="text-center text-gray-600 py-12">
              <p className="text-base">Your cart is empty.</p>
              <p className="text-sm text-gray-500">Add items to place an order</p>
            </div>
          ) : (
            <>
              {/* Items */}
              <div className="space-y-3">
                {items.map((it) => (
                  <div
                    key={it.dishId}
                    className="flex items-center justify-between gap-3 border rounded-lg p-3 bg-white shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      {/* Placeholder / random image */}
                      <img
                        src={getRandomImage(it.dishId)}
                        alt={it.name}
                        className="w-14 h-14 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-medium text-sm">{it.name}</p>
                        <p className="text-xs text-gray-500">Rs {it.price}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        value={it.quantity}
                        onChange={(e) =>
                          setQuantity(it.dishId, Number(e.target.value) || 1)
                        }
                        className="w-14 border rounded text-sm px-2 py-1 text-center"
                      />
                      <button
                        onClick={() => remove(it.dishId)}
                        className="text-xs text-red-500 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Checkout Section */}
              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1 text-gray-700">
                    Delivery Address
                  </label>
                  <input
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full border rounded px-3 py-2 text-sm"
                    placeholder="Enter delivery address"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1 text-gray-700">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full border rounded px-3 py-2 text-sm"
                  >
                    <option value="cod">Cash on Delivery</option>
                    <option value="card">Card</option>
                  </select>
                </div>

                <div className="text-sm space-y-1 border-t pt-3">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>Rs {totals.subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span>Rs {totals.deliveryFee}</span>
                  </div>
                  {totals.serviceFee > 0 && (
                    <div className="flex justify-between">
                      <span>Service Fee</span>
                      <span>Rs {totals.serviceFee}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-base pt-2 border-t">
                    <span>Total</span>
                    <span className="text-[#d70f64]">Rs {totals.total}</span>
                  </div>
                </div>

                <button
                  onClick={checkout}
                  className="w-full bg-[#d70f64] hover:bg-[#b50d52] text-white py-2 rounded-md text-sm font-medium transition"
                >
                  Proceed to Checkout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
