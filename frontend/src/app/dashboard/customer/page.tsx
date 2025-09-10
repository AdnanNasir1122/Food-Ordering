import { api } from "@/lib/api";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function CustomerDashboard() {
  const session = await getServerSession(authOptions);
  const token = (session as any)?.accessToken as string | undefined;
  if (!token) return <div className="p-6">Please sign in.</div>;
  const res = await fetch(`${process.env.API_BASE_URL || "http://localhost:5000/api"}/orders`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const orders = await res.json();
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-[#d70f64] mb-4">My Orders</h1>
      <div className="space-y-3">
        {orders?.map((o: any) => (
          <div key={o._id} className="bg-white rounded-lg border p-4">
            <div className="font-semibold">{o.restaurant?.name || "Restaurant"}</div>
            <div className="text-sm text-gray-600">Status: {o.status}</div>
            <div className="text-sm text-gray-600">Total: Rs {o.total}</div>
          </div>
        ))}
      </div>
    </div>
  );
}






