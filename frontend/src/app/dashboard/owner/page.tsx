import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function OwnerDashboard() {
  const session = await getServerSession(authOptions);
  const token = (session as any)?.accessToken as string | undefined;

  if (!token) return <div className="p-6">Please sign in.</div>;

  const base = process.env.API_BASE_URL || "http://localhost:5000/api";
  const res = await fetch(`${base}/analytics/summary`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const summary = await res.json();

  return (
    <div
      className="min-h-screen p-6 bg-cover bg-center"
      style={{ backgroundImage: "url('/1.jpg')" }}
    >
      <div className="max-w-6xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-[#d70f64] mb-4">
          Restaurant Analytics
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card title="Daily" data={summary.daily} />
          <Card title="Weekly" data={summary.weekly} />
          <Card title="Monthly" data={summary.monthly} />
        </div>
      </div>
    </div>
  );
}

function Card({ title, data }: { title: string; data: any }) {
  return (
    <div className="bg-white border-2 border-[#d70f64] rounded-xl shadow-md p-5 hover:shadow-lg transition-shadow">
      <div className="font-semibold text-lg text-[#d70f64] mb-2">{title}</div>
      <div className="text-gray-600 text-sm mb-1">Orders: {data?.count ?? 0}</div>
      <div className="text-gray-600 text-sm">Revenue: Rs {data?.revenue ?? 0}</div>
    </div>
  );
}




