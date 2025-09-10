"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

interface Order {
  _id: string;
  customer: {
    name: string;
    phone: string;
  };
  restaurant: {
    name: string;
    address: string;
  };
  status: string;
  total: number;
  deliveryAddress: string;
  createdAt: string;
}

export default function RiderDashboard() {
  const { data: session } = useSession();
  const router = useRouter();
  const token = (session as any)?.accessToken as string | undefined;
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    if (!token) return;
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  }, [token]);

  const { data: requests, refetch: refetchRequests } = useQuery({
    queryKey: ["rider-requests"],
    enabled: !!token,
    queryFn: async () => (await api.get("/riders/requests")).data,
  });

  const { data: myOrders, refetch: refetchMyOrders } = useQuery({
    queryKey: ["rider-my-orders"],
    enabled: !!token,
    queryFn: async () => (await api.get("/riders/my-orders")).data,
  });

  const accept = async (id: string) => {
    if (!token) return;
    await api.post(`/riders/accept/${id}`);
    refetchRequests();
    refetchMyOrders();
  };

  const updateStatus = async (orderId: string, status: string) => {
    if (!token) return;
    setUpdatingStatus(orderId);
    try {
      await api.patch(`/orders/${orderId}/update-status`, { status });
      refetchMyOrders();
    } catch (error: any) {
      alert(
        `Failed to update status: ${error.response?.data?.message || error.message}`
      );
    } finally {
      setUpdatingStatus(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ready":
        return "bg-yellow-100 text-yellow-800";
      case "on_the_way":
        return "bg-blue-100 text-blue-800";
      case "picked_up":
        return "bg-purple-100 text-purple-800";
      case "delivered":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getNextStatus = (currentStatus: string) => {
    switch (currentStatus) {
      case "on_the_way":
        return "picked_up";
      case "picked_up":
        return "delivered";
      default:
        return null;
    }
  };

  if (!token) return <div className="p-6">Please sign in.</div>;

  // Filtered orders
  const filteredRequests =
    filter === "all"
      ? requests
      : requests?.filter((o: Order) => o.status === filter);
  const filteredMyOrders =
    filter === "all"
      ? myOrders
      : myOrders?.filter((o: Order) => o.status === filter);

  const statusOptions = [
    { label: "All", value: "all" },
    { label: "Ready", value: "ready" },
    { label: "On the Way", value: "on_the_way" },
    { label: "Picked Up", value: "picked_up" },
    { label: "Delivered", value: "delivered" },
  ];

  return (
    <div
     
    >
      <div className="bg-black/40 min-h-screen p-6">
        <div className="max-w-7xl mx-auto flex gap-6">
          {/* Sidebar Filters */}
          <aside className="w-64 bg-white/90 backdrop-blur-md rounded-xl shadow-md p-4 h-fit">
            <h2 className="text-lg font-semibold text-gray-800 mb-3">
              Filters
            </h2>
            <ul className="space-y-2 text-sm font-medium">
              {statusOptions.map((s) => (
                <li
                  key={s.value}
                  onClick={() => setFilter(s.value)}
                  className={`px-3 py-2 rounded-lg cursor-pointer hover:bg-[#d70f64]/10 ${
                    filter === s.value ? "bg-[#d70f64]/20 font-semibold" : ""
                  }`}
                >
                  {s.label}
                </li>
              ))}
            </ul>
          </aside>

          {/* Main Content */}
          <main className="flex-1 space-y-6">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold text-[#d70f64]">
                Rider Dashboard
              </h1>
              <button
                onClick={() => router.push("/dashboard/rider/profile")}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                Profile
              </button>
            </div>

            {/* Available Requests */}
            <div>
              <h2 className="text-lg font-semibold mb-4">
                Available Delivery Requests
              </h2>
              <div className="space-y-3">
                {filteredRequests?.map((order: Order) => (
                  <div
                    key={order._id}
                    className="flex items-center justify-between bg-white border rounded-lg p-3 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-[#d70f64] flex items-center justify-center text-white font-bold">
                        R
                      </div>
                      <div>
                        <p className="font-medium text-sm">
                          Order #{order._id.slice(-6)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {order.restaurant.name} → {order.customer.name}
                        </p>
                        <p className="text-xs text-gray-500">Rs {order.total}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status.replace("_", " ").toUpperCase()}
                      </span>
                      <button
                        onClick={() => accept(order._id)}
                        className="bg-[#d70f64] text-white px-3 py-1 rounded-md text-xs hover:bg-[#b80d4f]"
                      >
                        Accept
                      </button>
                    </div>
                  </div>
                ))}
                {(!filteredRequests || filteredRequests.length === 0) && (
                  <div className="text-center py-8 text-gray-500">
                    No delivery requests available right now
                  </div>
                )}
              </div>
            </div>

            {/* My Assigned Orders */}
            <div>
              <h2 className="text-lg font-semibold mb-4">My Assigned Orders</h2>
              <div className="space-y-3">
                {filteredMyOrders?.map((order: Order) => (
                  <div
                    key={order._id}
                    className="flex items-center justify-between bg-white border rounded-lg p-3 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-green-600 flex items-center justify-center text-white font-bold">
                        C
                      </div>
                      <div>
                        <p className="font-medium text-sm">
                          Order #{order._id.slice(-6)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {order.customer.name} ({order.customer.phone})
                        </p>
                        <p className="text-xs text-gray-500">
                          Delivery: {order.deliveryAddress}
                        </p>
                        <p className="text-xs text-gray-500">Rs {order.total}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status.replace("_", " ").toUpperCase()}
                      </span>
                      {getNextStatus(order.status) && (
                        <button
                          onClick={() =>
                            updateStatus(order._id, getNextStatus(order.status)!)
                          }
                          disabled={updatingStatus === order._id}
                          className="bg-green-600 text-white px-3 py-1 rounded-md text-xs hover:bg-green-700 disabled:opacity-50"
                        >
                          {updatingStatus === order._id
                            ? "Updating..."
                            : order.status === "on_the_way"
                            ? "Picked Up"
                            : order.status === "picked_up"
                            ? "Delivered"
                            : ""}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {(!filteredMyOrders || filteredMyOrders.length === 0) && (
                  <div className="text-center py-8 text-gray-500">
                    No assigned orders
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}