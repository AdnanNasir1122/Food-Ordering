"use client";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export default function OrdersPage() {
  const { data: session, status } = useSession();
  const token = (session as any)?.accessToken as string | undefined;
  const { data, isLoading } = useQuery({
    queryKey: ['orders'],
    enabled: !!token,
    queryFn: async () => {
      if (!token) return [] as any[];
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      return (await api.get('/orders')).data;
    }
  });
  if (status === 'loading') return <div className="p-6">Loading...</div>;
  if (!token) return <div className="p-6">Please sign in.</div>;
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-[#d70f64] mb-4">My Orders</h1>
      <div className="space-y-3">
        {data?.map((o: any) => (
          <div key={o._id} className="bg-white border rounded p-4">
            <div className="flex items-center justify-between">
              <div className="font-semibold">{o?.restaurant?.name || 'Restaurant'}</div>
              <span className="text-xs px-2 py-0.5 rounded bg-gray-100">{o.status}</span>
            </div>
            <div className="text-sm text-gray-600 mt-2">{new Date(o.createdAt).toLocaleString()}</div>
            <div className="mt-2 text-sm">
              {o.items.map((it: any) => (
                <div key={it.dish} className="flex items-center justify-between">
                  <span>{it.name} × {it.quantity}</span>
                  <span>Rs {it.price * it.quantity}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between font-medium">
              <span>Total</span>
              <span>Rs {o.total}</span>
            </div>
          </div>
        ))}
        {(!data || data.length === 0) && <div className="text-gray-600">No orders yet.</div>}
      </div>
    </div>
  );
}


