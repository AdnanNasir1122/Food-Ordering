"use client";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useCart } from "@/store/cart";
import { useSession } from "next-auth/react";
import { useState } from "react";

export default function RestaurantMenuPage() {
  const params = useParams();
  const restaurantId = params?.id as string;
  const router = useRouter();
  const { data: session } = useSession();
  const role = (session as any)?.role as string | undefined;

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 6;

  const { data: dishes, isLoading } = useQuery({
    queryKey: ["dishes", restaurantId],
    queryFn: async () =>
      (await api.get(`/dishes?restaurant=${restaurantId}`)).data,
  });

  const add = useCart((s) => s.add);
  const setRestaurant = useCart((s) => s.setRestaurant);

  // filter + pagination
  const filtered =
    (dishes || []).filter((d: any) =>
      d.name.toLowerCase().includes(search.toLowerCase())
    ) || [];
  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div
      className="p-6 max-w-6xl mx-auto min-h-screen"
      style={{
        backgroundImage: "url('/1.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Heading + Search */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-3">
        <h1 className="text-2xl font-bold text-[#d70f64]">Menu</h1>
        <input
          type="text"
          placeholder="Search dishes..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#d70f64] w-full md:w-64"
        />
      </div>

      {/* Loading */}
      {isLoading && <p className="text-gray-700">Loading...</p>}

      {/* Dish Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginated?.map((d: any) => (
          <div
            key={d._id}
            className="bg-white/90 backdrop-blur-md rounded-lg shadow-md hover:shadow-lg transition transform hover:-translate-y-1"
          >
            {/* ✅ Logo Style Image Box */}
            {d.image ? (
              <div className="w-full h-24 bg-gray-100 flex items-center justify-center rounded-t-lg overflow-hidden">
                <img
                  src={d.image}
                  alt={d.name}
                  className="max-h-20 object-contain p-2 transition-transform duration-300 hover:scale-105"
                />
              </div>
            ) : (
              <div className="w-full h-24 bg-gray-200 flex items-center justify-center rounded-t-lg text-gray-500">
                No Image
              </div>
            )}

            {/* ✅ Compact Card Body */}
            <div className="p-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-base text-gray-800 truncate">
                    {d.name}
                  </h3>
                  <span className="font-bold text-[#d70f64]">Rs {d.price}</span>
                </div>
                <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                  {d.description || "Delicious meal"}
                </p>
              </div>

              {/* Add to Cart */}
              <div className="flex justify-end mt-3">
                <button
                  className="bg-[#d70f64] text-white px-3 py-1 rounded-lg text-xs hover:bg-pink-700 transition"
                  onClick={() => {
                    if (!role) return router.push("/login");
                    if (role !== "customer") return;
                    setRestaurant(restaurantId);
                    add({
                      dishId: d._id,
                      name: d.name,
                      price: d.price,
                      restaurantId,
                    } as any);
                  }}
                >
                  + Add
                </button>
              </div>
            </div>
          </div>
        ))}

        {(!paginated || paginated.length === 0) && (
          <div className="text-gray-600 bg-white/80 backdrop-blur-md p-4 rounded-lg shadow-md col-span-full">
            No dishes found.
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-8">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 disabled:opacity-50 hover:bg-gray-300 transition"
          >
            Prev
          </button>
          <span className="font-medium text-gray-700">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 disabled:opacity-50 hover:bg-gray-300 transition"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
