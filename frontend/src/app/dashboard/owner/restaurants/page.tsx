"use client";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export default function OwnerRestaurantsPage() {
  const { data: session, status } = useSession();
  const token = (session as any)?.accessToken as string | undefined;

  const { data: list } = useQuery({
    queryKey: ["owner-restaurants"],
    enabled: !!token,
    queryFn: async () => {
      if (!token) return [] as any[];
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      return (await api.get(`/restaurants/mine`)).data;
    },
  });

  if (status === "loading") return <div className="p-6">Loading...</div>;
  if (!token) return <div className="p-6">Please sign in.</div>;

  return (
    <div
      className="min-h-screen p-6 bg-cover bg-center"
      style={{ backgroundImage: "url('/1.jpg')" }}
    >
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold text-[#d70f64]">My Restaurants</h1>
          <Link
            href="/dashboard/owner/restaurants/new"
            className="bg-[#d70f64] text-white px-4 py-2 rounded hover:bg-[#b80d4f] transition"
          >
            Add New
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {list?.map((r: any) => {
            const base =
              process.env.NEXT_PUBLIC_API_BASE_URL ||
              process.env.API_BASE_URL ||
              "http://localhost:5000/api";
            const origin = base.replace(/\/$/, "").replace(/\/api$/, "");
            const logo =
              r?.logoUrl && r.logoUrl.startsWith("/") ? `${origin}${r.logoUrl}` : r.logoUrl;

            return (
              <div
                key={r._id}
                className="bg-white border-2 border-[#d70f64] rounded-xl shadow-md p-5 hover:shadow-lg transition-shadow"
              >
                {logo && (
                  <img
                    src={logo}
                    alt={r.name}
                    className="h-20 w-20 rounded object-cover mb-3"
                  />
                )}
                <div className="font-semibold text-lg text-[#d70f64] mb-1">
                  {r.name}{" "}
                  <span className="ml-2 text-xs px-2 py-0.5 rounded bg-gray-100">
                    {r.approvalStatus || (r.isApproved ? "approved" : "pending")}
                  </span>
                </div>
                <div className="text-gray-600 text-sm mb-3">{r.description}</div>
                <div className="flex gap-3">
                  <Link
                    href={`/dashboard/owner/restaurants/${r._id}`}
                    className="text-[#d70f64] font-medium hover:underline"
                  >
                    View
                  </Link>
                  <Link
                    href={`/dashboard/owner/restaurants/${r._id}/edit`}
                    className="text-[#d70f64] font-medium hover:underline"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
