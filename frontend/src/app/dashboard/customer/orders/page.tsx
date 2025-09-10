"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface OrderItem {
  dish: string;
  name: string;
  price: number;
  quantity: number;
}

interface Order {
  _id: string;
  restaurant: {
    _id: string;
    name: string;
    logoUrl?: string;
  };
  items: OrderItem[];
  status: string;
  deliveryAddress: string;
  paymentMethod: string;
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  total: number;
  createdAt: string;
}

export default function CustomerOrders() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  // pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6; // number of orders per page

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/login");
      return;
    }
    if ((session as any)?.role !== "customer") {
      router.push("/");
      return;
    }
  }, [session, status, router]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = (session as any)?.accessToken;
        if (!token) return;

        api.defaults.headers.common.Authorization = `Bearer ${token}`;
        const response = await api.get("/orders");
        setOrders(response.data);
      } catch (error) {
        console.error("Failed to fetch orders:", error);
      } finally {
        setLoading(false);
      }
    };

    if (session) {
      fetchOrders();
    }
  }, [session]);

  if (status === "loading" || loading) {
    return <div className="p-6">Loading...</div>;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "placed": return "bg-yellow-100 text-yellow-800";
      case "accepted": return "bg-blue-100 text-blue-800";
      case "rejected": return "bg-red-100 text-red-800";
      case "preparing": return "bg-orange-100 text-orange-800";
      case "ready": return "bg-purple-100 text-purple-800";
      case "on_the_way": return "bg-indigo-100 text-indigo-800";
      case "delivered": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // filter logic
  const filteredOrders =
    filter === "all" ? orders : orders.filter((order) => order.status === filter);

  // pagination logic
  const totalPages = Math.ceil(filteredOrders.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedOrders = filteredOrders.slice(startIndex, startIndex + pageSize);

  return (
    <div
      className="p-6 max-w-7xl mx-auto min-h-screen flex"
      style={{
        backgroundImage: "url('/1.jpg')", // put in /public
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Sidebar filter */}
      <div className="w-48 bg-white/90 backdrop-blur-md shadow-md rounded-lg p-4 h-fit mr-6">
        <h2 className="text-lg font-semibold mb-4">Filter Orders</h2>
        <ul className="space-y-2 text-sm">
          {["all", "rejected", "ready", "delivered"].map((status) => (
            <li
              key={status}
              className={`cursor-pointer p-2 rounded ${
                filter === status
                  ? "bg-[#d70f64] text-white"
                  : "hover:bg-gray-100"
              }`}
              onClick={() => {
                setFilter(status);
                setCurrentPage(1); // reset to first page when filter changes
              }}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </li>
          ))}
        </ul>
      </div>

      {/* Orders List */}
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-[#d70f64] mb-6">My Orders</h1>

        {paginatedOrders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No orders found</p>
            <p className="text-gray-500">Try changing the filter or place a new order!</p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-4">
              {paginatedOrders.map((order) => (
                <div
                  key={order._id}
                  className="bg-white/90 backdrop-blur-md border rounded-lg shadow-md w-72 p-4 flex flex-col justify-between"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-base">
                        {order.restaurant.name}
                      </h3>
                      <p className="text-gray-600 text-xs">
                        Order #{order._id.slice(-6)} •{" "}
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        order.status
                      )}`}
                    >
                      {order.status.replace("_", " ").toUpperCase()}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1">
                    {order.items.map((item, index) => (
                      <div
                        key={index}
                        className="flex justify-between text-xs text-gray-700"
                      >
                        <span>
                          {item.name} × {item.quantity}
                        </span>
                        <span>Rs {item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t mt-3 pt-2 text-xs">
                    <div className="flex justify-between mb-1">
                      <span>Subtotal:</span>
                      <span>Rs {order.subtotal}</span>
                    </div>
                    <div className="flex justify-between mb-1">
                      <span>Delivery Fee:</span>
                      <span>Rs {order.deliveryFee}</span>
                    </div>
                    {order.serviceFee > 0 && (
                      <div className="flex justify-between mb-1">
                        <span>Service Fee:</span>
                        <span>Rs {order.serviceFee}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-semibold text-gray-800">
                      <span>Total:</span>
                      <span>Rs {order.total}</span>
                    </div>
                  </div>

                  <div className="mt-2 text-xs text-gray-600">
                    <p>
                      <strong>Address:</strong> {order.deliveryAddress}
                    </p>
                    <p>
                      <strong>Payment:</strong>{" "}
                      {order.paymentMethod === "cod" ? "Cash on Delivery" : "Card"}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="flex justify-center mt-6 space-x-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`px-3 py-1 rounded ${
                    currentPage === i + 1
                      ? "bg-[#d70f64] text-white"
                      : "bg-gray-200"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
