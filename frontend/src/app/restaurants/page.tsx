"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function RestaurantsPage() {
  const { data: session } = useSession();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 6;

  useEffect(() => {
    const token = (session as any)?.accessToken as string | undefined;
    if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  }, [session]);

  const { data, isLoading } = useQuery({
    queryKey: ["restaurants"],
    queryFn: async () => (await api.get("/restaurants")).data,
  });

  // filter + pagination
  const filtered = (data || []).filter((r: any) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div
      className="p-6 max-w-7xl mx-auto min-h-screen"
      style={{
        backgroundImage: "url('/1.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Heading + Search */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#d70f64]">Discover Restaurants</h1>
        <input
          type="text"
          placeholder="Search restaurants..."
          className="mt-3 md:mt-0 border rounded-lg px-4 py-2 w-full md:w-64 shadow-sm focus:ring-2 focus:ring-[#d70f64] focus:outline-none"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {/* Loader */}
      {isLoading && <p className="text-white">Loading...</p>}

      {/* Card Grid (same as Customer Orders style) */}
      <div className="flex flex-wrap gap-4">
        {paginated?.map((r: any) => {
          const base =
            process.env.NEXT_PUBLIC_API_BASE_URL ||
            process.env.API_BASE_URL ||
            "http://localhost:5000/api";
          const origin = base.replace(/\/$/, "").replace(/\/api$/, "");
          const logo =
            r?.logoUrl && r.logoUrl.startsWith("/")
              ? `${origin}${r.logoUrl}`
              : r.logoUrl;

          return (
            <Link
              href={`/restaurants/${r._id}`}
              key={r._id}
              className="bg-white/90 backdrop-blur-md border rounded-lg shadow-md w-72 p-4 flex flex-col justify-between hover:shadow-lg transition transform hover:-translate-y-1"
            >
              {/* Top Info */}
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-base text-gray-800">
                    {r.name}
                  </h3>
                  <p className="text-gray-600 text-xs truncate max-w-[150px]">
                    {r.address}
                  </p>
                </div>
                {logo ? (
                  <img
                    src={logo}
                    alt={r.name}
                    className="w-10 h-10 object-contain rounded-full border"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-xs text-gray-600">
                    N/A
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="mt-3 text-xs text-gray-700 line-clamp-3">
                {r.description || "No description available"}
              </div>

              {/* CTA */}
              <div className="mt-3 pt-2 border-t text-xs font-semibold text-[#d70f64] text-right">
                View Menu →
              </div>
            </Link>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-6">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1.5 rounded-lg bg-gray-200 text-gray-700 disabled:opacity-50 hover:bg-gray-300 text-sm"
          >
            Prev
          </button>
          <span className="font-medium text-gray-700 text-sm">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1.5 rounded-lg bg-gray-200 text-gray-700 disabled:opacity-50 hover:bg-gray-300 text-sm"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
