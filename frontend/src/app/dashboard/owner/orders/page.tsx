"use client";
import { useSession } from "next-auth/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useState } from "react";

interface OrderItem {
  dish: string;
  name: string;
  price: number;
  quantity: number;
}

interface Order {
  _id: string;
  customer: {
    name: string;
    phone: string;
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

export default function OwnerOrdersPage() {
  const { data: session } = useSession();
  const token = (session as any)?.accessToken as string | undefined;
  const qc = useQueryClient();

  const [filter, setFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const { data, isLoading } = useQuery({
    queryKey: ["owner-orders"],
    queryFn: async () => {
      if (!token) return [] as Order[];
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      return (await api.get("/owner/orders")).data;
    },
  });

  const updateStatus = async (id: string, status: string) => {
    if (!token) return;
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    await api.patch(`/orders/${id}/status`, { status });
    qc.invalidateQueries({ queryKey: ["owner-orders"] });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "placed": return "bg-yellow-100 text-yellow-800";
      case "accepted": return "bg-blue-100 text-blue-800";
      case "rejected": return "bg-red-100 text-red-800";
      case "preparing": return "bg-orange-100 text-orange-800";
      case "ready": return "bg-purple-100 text-purple-800";
      case "on_the_way": return "bg-indigo-100 text-indigo-800";
      case "picked_up": return "bg-purple-100 text-purple-800";
      case "delivered": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) return <div className="p-6">Loading orders...</div>;

  // Filtered orders
  const filteredData = filter === "all" ? data : data?.filter((o: Order) => o.status === filter);

  // Pagination
  const totalPages = Math.ceil((filteredData?.length || 0) / pageSize);
  const paginatedData = filteredData?.slice((page - 1) * pageSize, page * pageSize);

  const statusOptions = [
    { label: "All", value: "all" },
    { label: "Placed", value: "placed" },
    { label: "Accepted", value: "accepted" },
    { label: "Rejected", value: "rejected" },
    { label: "Preparing", value: "preparing" },
    { label: "Ready", value: "ready" },
    { label: "On The Way", value: "on_the_way" },
    { label: "Picked Up", value: "picked_up" },
    { label: "Delivered", value: "delivered" },
    { label: "Cancelled", value: "cancelled" },
  ];

  return (
    <div className="bg-black/40 min-h-screen p-6">
      <div className="max-w-7xl mx-auto flex gap-6">
        {/* Sidebar Filters */}
        <aside className="w-64 bg-white/90 backdrop-blur-md rounded-xl shadow-md p-4 h-fit">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Filters</h2>
          <ul className="space-y-2 text-sm font-medium">
            {statusOptions.map((s) => (
              <li
                key={s.value}
                onClick={() => { setFilter(s.value); setPage(1); }}
                className={`px-3 py-2 rounded-lg cursor-pointer hover:bg-[#d70f64]/10 ${
                  filter === s.value ? "bg-[#d70f64]/20 font-semibold" : ""
                }`}
              >
                {s.label}
              </li>
            ))}
          </ul>
        </aside>

        {/* Orders Cards */}
        <main className="flex-1 space-y-4">
          <h1 className="text-2xl font-bold text-[#d70f64] mb-4">Incoming Orders</h1>
          {paginatedData?.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No orders found
            </div>
          ) : (
            <div className="flex flex-wrap gap-4">
              {paginatedData?.map((order: Order) => (
                <div key={order._id} className="w-full md:w-[48%] bg-white border rounded-lg p-4 shadow-md flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold text-lg">Order #{order._id.slice(-8)}</h3>
                      <p className="text-gray-600 text-sm">
                        Customer: {order.customer.name} ({order.customer.phone})
                      </p>
                      <p className="text-gray-600 text-sm">
                        {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {order.status.replace("_", " ").toUpperCase()}
                    </span>
                  </div>

                  <div className="space-y-1 mb-2">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm bg-gray-50 p-2 rounded">
                        <span>{item.name} x {item.quantity}</span>
                        <span>Rs{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-2 text-sm mb-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span><span>Rs{order.subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery Fee:</span><span>Rs{order.deliveryFee}</span>
                    </div>
                    {order.serviceFee > 0 && (
                      <div className="flex justify-between">
                        <span>Service Fee:</span><span>Rs{order.serviceFee}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-semibold">
                      <span>Total:</span><span>Rs{order.total}</span>
                    </div>
                  </div>

                  <div className="mt-2 text-sm text-gray-600">
                    <p><strong>Address:</strong> {order.deliveryAddress}</p>
                    <p><strong>Payment:</strong> {order.paymentMethod === "cod" ? "Cash on Delivery" : "Card"}</p>
                  </div>

                  <div className="mt-2 flex gap-2 flex-wrap">
                    {order.status === "placed" && (
                      <>
                        <button onClick={() => updateStatus(order._id, "accepted")} className="bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700 text-xs">Accept</button>
                        <button onClick={() => updateStatus(order._id, "rejected")} className="bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-700 text-xs">Reject</button>
                      </>
                    )}
                    {order.status === "accepted" && (
                      <button onClick={() => updateStatus(order._id, "preparing")} className="bg-orange-600 text-white px-3 py-1 rounded-md hover:bg-orange-700 text-xs">Start Preparing</button>
                    )}
                    {order.status === "preparing" && (
                      <button onClick={() => updateStatus(order._id, "ready")} className="bg-purple-600 text-white px-3 py-1 rounded-md hover:bg-purple-700 text-xs">Mark Ready</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-4 space-x-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1 rounded-md border ${
                    page === p ? "bg-[#d70f64] text-white" : "bg-white text-gray-700"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
